"""
API views for AI employee assistant.
"""
import json
import logging
from typing import Dict, Any
from django.http import JsonResponse
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings

from accounts.jwt_auth import MultiUserJWTAuthentication
from .services import AISystemService
from .gemini import GeminiService
from .prompts import AIPrompts

logger = logging.getLogger(__name__)


class EmployeeAssistantView(APIView):
    """
    AI Employee Assistant API endpoint.
    Requires authentication and employee permissions.
    
    This endpoint powers the internal employee AI assistant (Microbot).
    It handles:
    - System finding: "What systems does QA use?"
    - System status: "Is payroll down?"
    - Onboarding: "What systems should I use?"
    - General help: "How do I access X system?"
    """
    # ✅ FIX: Move authentication_classes to CLASS LEVEL
    authentication_classes = [MultiUserJWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        """
        Handle AI assistant queries.
        
        Expected payload:
        {
            "query": "What systems does QA use?",
            "context": {}  # Optional additional context
        }
        
        Returns:
        {
            "reply": "AI generated response",
            "type": "text" | "systems" | "status",
            "systems": [],  # Optional: list of systems
            "statusSystem": {},  # Optional: single system for status
            "intent": "system_finder" | "system_status" | "onboarding" | "general_help" | "out_of_scope"
        }
        """
        try:
            # Get user query
            query = request.data.get('query', '').strip()
            if not query:
                return Response(
                    {"error": "Query is required"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Log the query (anonymized for privacy)
            logger.info(f"AI Assistant query from user {request.user.id}: '{query[:50]}...'")
            
            # Get user (now properly authenticated!)
            user = request.user
            logger.info(f"Authenticated user: {user.id} ({user.email})")
            
            # Get accessible systems for this user
            accessible_systems = AISystemService.get_accessible_systems_for_user(user)
            
            if not accessible_systems:
                logger.warning(f"No accessible systems found for user {user.id}")
                return Response({
                    "reply": "I don't have access to any systems information for your account. Please contact your administrator.",
                    "type": "text",
                    "intent": "general_help"
                })
            
            # ✅ FIXED: Extract unique department NAMES for intent classification
            available_departments = set()
            for sys in accessible_systems:
                dept_names = sys.get('department_names', [])
                if dept_names:
                    available_departments.update(dept_names)
                # Also include category_name for backward compatibility
                category = sys.get('category_name')
                if category and isinstance(category, str):
                    available_departments.add(category)
            
            available_departments_list = list(available_departments)
            logger.info(f"Available departments for classification: {available_departments_list}")
            
            # Initialize Gemini service
            try:
                gemini_service = GeminiService()
            except ValueError as e:
                logger.error(f"Failed to initialize Gemini service: {e}")
                return Response({
                    "reply": "AI service is currently unavailable. Please try again later or contact IT support.",
                    "type": "text",
                    "intent": "error"
                }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
            
            # Classify intent
            intent_data = gemini_service.classify_intent(query, available_departments_list)
            intent = intent_data.get('intent', 'general_help')
            target_system = intent_data.get('system')
            target_department = intent_data.get('department')
            target_category = intent_data.get('category')  # Still supported for backward compatibility
            
            # Build maintenance context for prompts
            maintenance_context = AISystemService.build_maintenance_context(accessible_systems)
            
            # Route based on intent
            if intent == 'out_of_scope':
                logger.info(f"Out of scope query detected: '{query}'")
                return Response({
                    "reply": "I'm designed to help with MicroGenesis internal systems. Please ask me about systems, status, or onboarding assistance.",
                    "type": "text",
                    "intent": intent
                })
            
            elif intent == 'system_finder':
                logger.info(f"System finder intent detected for query: '{query}'")
                
                # Filter systems based on query
                filtered_systems = accessible_systems
                
                if target_department:
                    filtered_systems = AISystemService.get_systems_by_department(
                        filtered_systems, target_department
                    )
                    logger.info(f"Filtered by department '{target_department}': {len(filtered_systems)} systems")
                
                # ✅ FIX: Use department filtering for category too (since categories are now departments)
                elif target_category:
                    filtered_systems = AISystemService.get_systems_by_department(
                        filtered_systems, target_category
                    )
                    logger.info(f"Filtered by category/department '{target_category}': {len(filtered_systems)} systems")
                
                # Generate response
                prompt = AIPrompts.get_system_finder_prompt(
                    query, filtered_systems, maintenance_context
                )
                reply = gemini_service.generate_response(prompt)
                
                logger.info(f"System finder response generated, returning {len(filtered_systems)} systems")
                
                return Response({
                    "reply": reply,
                    "type": "systems" if len(filtered_systems) > 0 else "text",
                    "systems": filtered_systems[:settings.AI_ASSISTANT_CONFIG['MAX_SYSTEMS_PER_RESPONSE']],
                    "intent": intent
                })
            
            elif intent == 'system_status':
                logger.info(f"System status intent detected for query: '{query}'")
                
                specific_system = None
                
                # Find specific system if mentioned
                if target_system:
                    specific_system = AISystemService.find_system_by_name(
                        accessible_systems, target_system
                    )
                    if specific_system:
                        logger.info(f"Found specific system: {specific_system['title']}")
                    else:
                        logger.info(f"System '{target_system}' not found in accessible systems")
                
                # Generate response
                prompt = AIPrompts.get_system_status_prompt(
                    query, accessible_systems, maintenance_context, specific_system
                )
                reply = gemini_service.generate_response(prompt)
                
                response_data = {
                    "reply": reply,
                    "type": "status" if specific_system else "text",
                    "intent": intent
                }
                
                if specific_system:
                    response_data["statusSystem"] = specific_system
                
                logger.info(f"System status response generated")
                return Response(response_data)
            
            elif intent == 'onboarding':
                logger.info(f"Onboarding intent detected for query: '{query}'")
                
                # Get onboarding recommendations
                recommended = AISystemService.get_onboarding_recommendations(
                    user, accessible_systems
                )
                
                # Generate response
                prompt = AIPrompts.get_onboarding_prompt(
                    query, recommended, accessible_systems, maintenance_context
                )
                reply = gemini_service.generate_response(prompt)
                
                logger.info(f"Onboarding response generated, recommending {len(recommended)} systems")
                
                return Response({
                    "reply": reply,
                    "type": "systems" if len(recommended) > 0 else "text",
                    "systems": recommended,
                    "intent": intent
                })
            
            else:  # general_help
                logger.info(f"General help intent detected for query: '{query}'")
                
                # Generate general help response
                prompt = AIPrompts.get_general_help_prompt(
                    query, accessible_systems, maintenance_context
                )
                reply = gemini_service.generate_response(prompt)
                
                logger.info("General help response generated")
                
                return Response({
                    "reply": reply,
                    "type": "text",
                    "intent": intent
                })
                
        except json.JSONDecodeError as e:
            logger.error(f"JSON decode error in AI assistant: {e}")
            return Response(
                {"error": "Invalid request format"},
                status=status.HTTP_400_BAD_REQUEST
            )
        except ValueError as e:
            logger.error(f"Configuration error in AI assistant: {e}")
            return Response(
                {"error": "AI service configuration error"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except Exception as e:
            logger.error(f"AI assistant error: {e}", exc_info=True)
            return Response(
                {
                    "reply": "I'm experiencing technical difficulties. Please try again or contact IT support.",
                    "type": "text",
                    "intent": "error"
                },
                status=status.HTTP_200_OK  # Return 200 to show error to user
            )


def test_api_key(request):
    """
    Test endpoint to check if API key is loaded.
    Accessible without authentication for debugging.
    """
    from django.conf import settings
    import os
    
    data = {
        'gemini_api_key_configured': bool(getattr(settings, 'GEMINI_API_KEY', None)),
        'gemini_api_key_from_env': bool(os.getenv('GEMINI_API_KEY')),
        'ai_assistant_in_installed_apps': 'ai_assistant' in settings.INSTALLED_APPS,
        'debug_mode': settings.DEBUG,
        'frontend_url': getattr(settings, 'FRONTEND_CONFIG', {}).get('URL', 'Not configured'),
    }
    
    # Add API key info (masked)
    api_key = getattr(settings, 'GEMINI_API_KEY', None) or os.getenv('GEMINI_API_KEY')
    if api_key:
        data['api_key_mask'] = f"{api_key[:5]}...{api_key[-5:]}"
        data['api_key_length'] = len(api_key)
    
    return JsonResponse(data)