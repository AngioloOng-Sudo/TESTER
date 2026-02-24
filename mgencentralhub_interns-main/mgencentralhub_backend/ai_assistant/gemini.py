"""
Gemini API wrapper for AI assistant using Gemini 2.0 Flash.
Handles intent classification and response generation.
"""
import json
import logging
import os
from typing import Dict, Any, List
from django.conf import settings
import requests

logger = logging.getLogger(__name__)


class GeminiService:
    """Service for interacting with Gemini AI using Gemini 2.0 Flash."""
    
    def __init__(self):
        """Initialize Gemini with API key."""
        # Get API key from Django settings or environment
        api_key = getattr(settings, 'GEMINI_API_KEY', None) or os.getenv('GEMINI_API_KEY')
        
        if not api_key:
            logger.error("GEMINI_API_KEY not configured")
            raise ValueError(
                "GEMINI_API_KEY not found. "
                "Please ensure it's set in your .env file: GEMINI_API_KEY=your_key_here"
            )
        
        self.api_key = api_key
        self.base_url = "https://generativelanguage.googleapis.com/v1beta/models"
        self.model_id = "gemini-2.0-flash-001"  # Or "gemini-2.0-flash-exp" for experimental
        
        # Verify API key format
        if not api_key.startswith("AIza"):
            logger.warning(f"API key doesn't start with 'AIza'. First 10 chars: {api_key[:10]}")
        
        logger.info(f"Gemini service initialized with model: {self.model_id}")
    
    def _make_request(self, prompt: str, generation_config: Dict[str, Any] = None) -> str:
        """
        Make a request to Gemini API.
        
        Args:
            prompt: The prompt to send
            generation_config: Optional generation configuration
            
        Returns:
            Generated response text
        """
        if generation_config is None:
            generation_config = {
                "temperature": 0.2,
                "top_p": 0.8,
                "maxOutputTokens": 1024,
            }
        
        payload = {
            "contents": [
                {
                    "role": "user",
                    "parts": [{"text": prompt}]
                }
            ],
            "generationConfig": generation_config,
            "safetySettings": [
                {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"}
            ]
        }
        
        try:
            response = requests.post(
                f"{self.base_url}/{self.model_id}:generateContent?key={self.api_key}",
                headers={"Content-Type": "application/json"},
                json=payload,
                timeout=30  # 30 second timeout
            )
            
            response.raise_for_status()
            data = response.json()
            
            # Extract text from response
            if data.get('candidates') and len(data['candidates']) > 0:
                candidate = data['candidates'][0]
                if candidate.get('content') and candidate['content'].get('parts'):
                    text = candidate['content']['parts'][0]['text'].strip()
                    if text:
                        return text
            
            logger.error(f"Unexpected response format: {data}")
            raise ValueError("Empty or invalid response from Gemini API")
            
        except requests.exceptions.Timeout:
            logger.error("Gemini API request timed out")
            raise
        except requests.exceptions.RequestException as e:
            logger.error(f"Gemini API request failed: {e}")
            if hasattr(e, 'response') and e.response is not None:
                logger.error(f"Response status: {e.response.status_code}")
                logger.error(f"Response body: {e.response.text[:500]}")
            raise
        except Exception as e:
            logger.error(f"Error processing Gemini response: {e}")
            raise
    
    def classify_intent(self, query: str, available_departments: List[str] = None) -> Dict[str, Any]:
        """
        Classify user intent using Gemini.
        
        Args:
            query: User's question
            available_departments: List of available department names
            
        Returns:
            Dictionary with intent classification
        """
        if available_departments is None:
            available_departments = []
            
        try:
            classification_prompt = f"""
You are an intent classifier for an enterprise employee assistant called Microbot.
Analyze the user's query and return ONLY valid JSON.

Available departments in the company: {', '.join(available_departments) if available_departments else 'All departments'}

Query: "{query}"

Return JSON with exactly these fields:
1. "intent": one of ["system_finder", "system_status", "onboarding", "general_help", "out_of_scope"]
2. "system": system name if mentioned (or null)
3. "department": department name if mentioned (or null)
4. "category": category/department name if mentioned (or null) - for backward compatibility

Important rules:
1. "system_finder": User is asking to find systems by department/team (e.g., "What systems does QA use?", "Show finance systems", "What tools does engineering have?")
2. "system_status": User is asking about system status/availability (e.g., "Is payroll down?", "What's under maintenance?", "Is email working?")
3. "onboarding": User is asking for recommendations for new employees (e.g., "What systems should I use?", "I'm new here", "What should a new hire start with?")
4. "general_help": General questions about using systems or company processes
5. "out_of_scope": Questions completely unrelated to company systems

Department matching:
- Match department names loosely (e.g., "QA" = "Quality Assurance", "HR" = "Human Resources")
- "Engineering" department might also be called "Tech", "Development", "Dev"
- "Finance" might be called "Accounting", "Payroll"
- "IT" might be called "Tech Support", "Infrastructure"

Examples:
- Query: "What systems does the Finance team use?"
  Response: {{"intent": "system_finder", "system": null, "department": "Finance", "category": "Finance"}}

- Query: "Is the deployment system working?"
  Response: {{"intent": "system_status", "system": "deployment", "department": null, "category": null}}

- Query: "What does the engineering department use?"
  Response: {{"intent": "system_finder", "system": null, "department": "Engineering", "category": "Engineering"}}

- Query: "I'm new here, what should I use?"
  Response: {{"intent": "onboarding", "system": null, "department": null, "category": null}}

- Query: "What's the weather today?"
  Response: {{"intent": "out_of_scope", "system": null, "department": null, "category": null}}

- Query: "How do I submit an expense report?"
  Response: {{"intent": "general_help", "system": null, "department": null, "category": null}}

Return ONLY valid JSON, no other text, no markdown, no explanations.
            """
            
            response_text = self._make_request(classification_prompt, {
                "temperature": 0.1,  # Very low temperature for consistent classification
                "top_p": 0.3,
                "maxOutputTokens": 200,
            })
            
            # ✅ SAFETY: Check for empty response
            if not response_text:
                logger.warning("Gemini returned empty intent classification")
                return {"intent": "general_help", "system": None, 
                       "department": None, "category": None}
            
            # Clean response text
            response_text = response_text.strip()
            
            # Extract JSON from response
            if '```json' in response_text:
                response_text = response_text.split('```json')[1].split('```')[0]
            elif '```' in response_text:
                response_text = response_text.split('```')[1].split('```')[0]
            
            # Try to find JSON in the response
            import re
            json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
            if json_match:
                response_text = json_match.group(0)
            
            result = json.loads(response_text)
            
            # Validate intent
            valid_intents = ["system_finder", "system_status", "onboarding", 
                           "general_help", "out_of_scope"]
            if result.get('intent') not in valid_intents:
                result['intent'] = 'general_help'
            
            # Ensure department and category are properly set
            # If department is detected but category is null, copy department to category
            if result.get('department') and not result.get('category'):
                result['category'] = result['department']
            
            logger.info(f"Intent classification result: {result}")
            return result
            
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse Gemini intent response: {e}")
            logger.error(f"Raw response: {response_text[:200] if 'response_text' in locals() else 'No response'}")
            return {"intent": "general_help", "system": None, 
                   "department": None, "category": None}
        except ValueError as e:
            logger.error(f"Gemini returned empty response: {e}")
            return {"intent": "general_help", "system": None, 
                   "department": None, "category": None}
        except Exception as e:
            logger.error(f"Gemini intent classification failed: {e}")
            return {"intent": "general_help", "system": None, 
                   "department": None, "category": None}
    
    def generate_response(self, prompt: str) -> str:
        """
        Generate response from Gemini.
        Never hard-fail if systems already exist.
        """
        try:
            response_text = self._make_request(prompt, {
                "temperature": 0.2,
                "top_p": 0.8,
                "maxOutputTokens": 1024,
            })

            # ✅ Hard safety: Gemini sometimes returns empty text
            if not response_text or not response_text.strip():
                logger.warning("Gemini returned empty response text")
                return (
                    "Here are the systems available to you based on your access. "
                    "If you need more details about a specific system, feel free to ask."
                )

            return response_text.strip()

        except Exception as e:
            logger.error(f"Gemini response generation failed: {e}", exc_info=True)

            # ✅ DO NOT break the UX — frontend already has systems
            return (
                "Here are the systems available to you. "
                "If you need help with a specific system, let me know."
            )