# ai_assistant/views.py
"""
EmployeeAssistantView — AI Employee Assistant (Microbot).

Architecture:
  - IntentRouter classifies intent deterministically (no AI)
  - AISystemService handles all business logic deterministically (no AI)
  - GeminiService is called for ONLY 2 intents:
      1. system_description (when description qualifies)
      2. general_help

At most 1 AI call per request.
Most requests make 0 AI calls.
"""

import logging
from django.http import JsonResponse
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from accounts.jwt_auth import MultiUserJWTAuthentication
from .intent_router import IntentRouter, IntentResult
from .services import AISystemService
from .prompts import AIPrompts

logger = logging.getLogger(__name__)

# Max systems returned in a list response
_MAX_SYSTEMS = 20

# Deterministic fallback for empty system description
_NO_DESCRIPTION_REPLY = (
    "I have limited information about this system. "
    "Please contact IT support for more details."
)


# ---------------------------------------------------------------------------
# EmployeeAssistantView
# ---------------------------------------------------------------------------

class EmployeeAssistantView(APIView):
    """
    POST /api/ai-assistant/

    Expected payload:
        { "query": "Give me the payroll system" }

    Response envelope (always consistent):
        {
            "reply":   string,
            "type":    "text" | "systems" | "system" | "status",
            "systems": [],     # populated for list responses
            "system":  {},     # populated for single-system responses
            "intent":  string
        }
    """

    authentication_classes = [MultiUserJWTAuthentication]
    permission_classes = [IsAuthenticated]

    _router = IntentRouter()

    def post(self, request):
        query = (request.data.get("query") or "").strip()

        if not query:
            return Response(
                {"error": "Query is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = request.user
        logger.info(f"Assistant query | user={user.id} | query={query[:80]!r}")

        # ── 1. Fetch accessible systems (deterministic, RBAC-safe) ──────────
        accessible = AISystemService.get_accessible_systems_for_user(user)

        if not accessible:
            logger.warning(f"No accessible systems for user {user.id}")
            return self._reply(
                reply=(
                    "I don't have access to any systems information for your account. "
                    "Please contact your administrator."
                ),
                rtype="text",
                intent="general_help",
            )

        # ── 2. Route intent (pure Python, no AI) ────────────────────────────
        intent_result: IntentResult = self._router.route(query)
        intent = intent_result.intent
        logger.info(f"Intent routed: {intent_result}")

        # ── 3. Dispatch ──────────────────────────────────────────────────────
        try:
            if intent == "system_access":
                return self._handle_system_access(intent_result, accessible)

            elif intent == "favorite_add":
                return self._handle_favorite(intent_result, user, accessible, action="add")

            elif intent == "favorite_remove":
                return self._handle_favorite(intent_result, user, accessible, action="remove")

            elif intent == "replay_onboarding":
                return self._handle_onboarding(intent_result, user, accessible)

            elif intent == "onboarding":
                return self._handle_onboarding(intent_result, user, accessible)

            elif intent == "unavailable_systems":
                return self._handle_unavailable(intent_result, accessible)

            elif intent == "department_self":
                return self._handle_department_self(intent_result, user, accessible)

            elif intent == "department_specific":
                return self._handle_department_specific(intent_result, accessible)

            elif intent == "system_status":
                return self._handle_system_status(intent_result, accessible)

            elif intent == "system_description":
                return self._handle_system_description(intent_result, accessible)

            elif intent == "task_lookup":
                return self._handle_task_lookup(intent_result, accessible)

            else:  # general_help (catch-all)
                return self._handle_general_help(intent_result, accessible)

        except Exception as e:
            logger.error(f"Dispatch error for intent {intent!r}: {e}", exc_info=True)
            return self._reply(
                reply=(
                    "I'm experiencing a technical issue. "
                    "Please try again or contact IT support."
                ),
                rtype="text",
                intent=intent,
            )

    # ------------------------------------------------------------------ #
    # Intent handlers — all deterministic except system_description       #
    # and general_help                                                     #
    # ------------------------------------------------------------------ #

    def _handle_system_access(self, ir: IntentResult, accessible: list) -> Response:
        """
        "Give me the payroll system" / "Open the HR portal"
        Deterministic. No AI.
        """
        system = AISystemService.find_system_by_name(accessible, ir.system_name or "")

        if not system:
            return self._reply(
                reply=(
                    f"I couldn't find a system called '{ir.system_name}' in your accessible systems. "
                    "Please check the name or contact IT support."
                ),
                rtype="text",
                intent=ir.intent,
            )

        # Build a short deterministic reply
        status_note = ""
        if system.get("isUnderMaintenance"):
            status_note = " ⚠️ Note: this system is currently under maintenance — access may be limited."
        elif system.get("availability") not in ("active", None):
            status_note = f" Note: this system's current status is '{system['availability']}'."

        reply = f"Here is {system['title']}.{status_note}"

        return self._reply(reply=reply, rtype="system", intent=ir.intent, system=system)

    def _handle_favorite(
        self, ir: IntentResult, user, accessible: list, action: str
    ) -> Response:
        """
        "Add Payroll to my favorites" / "Remove Payroll from my favorites"
        Deterministic. DB write. No AI.
        """
        system = AISystemService.find_system_by_name(accessible, ir.system_name or "")

        if not system:
            name_hint = f"'{ir.system_name}'" if ir.system_name else "that system"
            return self._reply(
                reply=(
                    f"I couldn't find {name_hint} in your accessible systems. "
                    "Please check the name and try again."
                ),
                rtype="text",
                intent=ir.intent,
            )

        success, is_favorited, error_msg = AISystemService.toggle_favorite(user, system["id"])

        if not success:
            return self._reply(
                reply=f"I couldn't update your favorites: {error_msg}",
                rtype="text",
                intent=ir.intent,
            )

        action_label = "added to" if is_favorited else "removed from"
        reply = f"'{system['title']}' has been {action_label} your favorites."

        return Response({
            "reply":     reply,
            "type":      "favorite",
            "system":    system,
            "systems":   [],
            "favorited": is_favorited,
            "intent":    ir.intent,
        })

    def _handle_onboarding(self, ir: IntentResult, user, accessible: list) -> Response:
        """
        "I'm new here" / "Replay onboarding tutorial"
        Deterministic. No AI.
        """
        recommended = AISystemService.get_onboarding_recommendations(user, accessible)

        if not recommended:
            return self._reply(
                reply=(
                    "I don't have specific system recommendations for your profile yet. "
                    "Please check with your manager or IT to get started."
                ),
                rtype="text",
                intent=ir.intent,
            )

        dept = getattr(user, "department", None)
        dept_note = f" for the {dept.name} department" if dept else ""

        if ir.intent == "replay_onboarding":
            intro = f"Here are your onboarding system recommendations{dept_note}:"
        else:
            intro = f"Welcome! Here are the recommended systems to get you started{dept_note}:"

        return self._reply(
            reply=intro,
            rtype="systems",
            intent=ir.intent,
            systems=recommended,
        )

    def _handle_unavailable(self, ir: IntentResult, accessible: list) -> Response:
        """
        "What systems are unavailable?" / "What's under maintenance?"
        Deterministic. No AI.
        """
        unavailable = AISystemService.get_unavailable_systems(accessible)

        if not unavailable:
            return self._reply(
                reply="All your accessible systems are currently operational. ✅",
                rtype="text",
                intent=ir.intent,
            )

        count = len(unavailable)
        reply = (
            f"There {'is' if count == 1 else 'are'} currently "
            f"{count} system{'s' if count != 1 else ''} that "
            f"{'is' if count == 1 else 'are'} unavailable or under maintenance:"
        )

        return self._reply(
            reply=reply,
            rtype="systems",
            intent=ir.intent,
            systems=unavailable,
        )

    def _handle_department_self(self, ir: IntentResult, user, accessible: list) -> Response:
        """
        "Systems from my department"
        Deterministic. No AI. Uses user.department strictly.
        """
        systems, dept_name = AISystemService.get_user_department_systems(user, accessible)

        if dept_name is None:
            return self._reply(
                reply=(
                    "Your account does not have a department assigned. "
                    "Please contact HR to set your department, "
                    "then I'll be able to show you department-specific systems."
                ),
                rtype="text",
                intent=ir.intent,
            )

        if not systems:
            return self._reply(
                reply=(
                    f"No systems were found for the {dept_name} department. "
                    "Contact IT support if you believe you should have access."
                ),
                rtype="text",
                intent=ir.intent,
            )

        reply = f"Here are the systems available for the {dept_name} department:"

        return self._reply(
            reply=reply,
            rtype="systems",
            intent=ir.intent,
            systems=systems[:_MAX_SYSTEMS],
        )

    def _handle_department_specific(self, ir: IntentResult, accessible: list) -> Response:
        """
        "What systems does Finance use?" / "Show me QA tools"
        Deterministic. No AI.
        """
        dept_name = ir.department_name

        if not dept_name:
            return self._reply(
                reply="Could you specify which department you're looking for?",
                rtype="text",
                intent=ir.intent,
            )

        systems = AISystemService.get_systems_by_department(accessible, dept_name)

        if not systems:
            return self._reply(
                reply=(
                    f"No systems were found for the '{dept_name}' department in your accessible systems. "
                    "The department name may not match exactly — try another name or contact IT support."
                ),
                rtype="text",
                intent=ir.intent,
            )

        reply = f"Here are the systems for the {dept_name} department:"

        return self._reply(
            reply=reply,
            rtype="systems",
            intent=ir.intent,
            systems=systems[:_MAX_SYSTEMS],
        )

    def _handle_system_status(self, ir: IntentResult, accessible: list) -> Response:
        """
        "Is payroll down?" / "Is email working?"
        Deterministic. No AI.
        """
        system = AISystemService.find_system_by_name(accessible, ir.system_name or "")

        if not system:
            name_hint = f"'{ir.system_name}'" if ir.system_name else "that system"
            return self._reply(
                reply=(
                    f"I couldn't find {name_hint} in your accessible systems. "
                    "Please check the name or contact IT support."
                ),
                rtype="text",
                intent=ir.intent,
            )

        availability = system.get("availability", "active")
        is_maintenance = system.get("isUnderMaintenance", False)
        is_active = system.get("isActive", True)

        if is_maintenance:
            reply = (
                f"⚠️ {system['title']} is currently under maintenance. "
                "Access may be limited. Please check back later or contact IT support."
            )
        elif not is_active or availability == "inactive":
            reply = (
                f"❌ {system['title']} is currently inactive. "
                "Contact IT support for assistance."
            )
        elif availability == "coming_soon":
            reply = f"🕐 {system['title']} is coming soon and is not yet available."
        elif availability == "scheduled":
            reply = f"📅 {system['title']} has scheduled maintenance. It may be temporarily unavailable."
        else:
            reply = f"✅ {system['title']} is operational and available."

        return self._reply(
            reply=reply,
            rtype="status",
            intent=ir.intent,
            system=system,
        )

    def _handle_system_description(self, ir: IntentResult, accessible: list) -> Response:
        """
        "What does the Payroll system do?" / "Explain the Deployment tool"

        Logic:
          1. Find system deterministically
          2. If description >= MIN_DESCRIPTION_LENGTH_FOR_AI → call AI once
          3. If description too short / empty → return deterministic fallback
        """
        system = AISystemService.find_system_by_name(accessible, ir.system_name or "")

        if not system:
            name_hint = f"'{ir.system_name}'" if ir.system_name else "that system"
            return self._reply(
                reply=(
                    f"I couldn't find {name_hint} in your accessible systems. "
                    "Please check the name or contact IT support."
                ),
                rtype="text",
                intent=ir.intent,
            )

        description = system.get("description", "")

        # Skip AI if description is too short — return deterministic fallback
        if not AISystemService.description_qualifies_for_ai(description):
            return self._reply(
                reply=_NO_DESCRIPTION_REPLY,
                rtype="system",
                intent=ir.intent,
                system=system,
            )

        # ── Single AI call ──────────────────────────────────────────────
        try:
            from .gemini import GeminiService
            gemini = GeminiService()
            prompt = AIPrompts.build_description_prompt(system["title"], description)
            reply = gemini.generate_explanation(prompt)
        except ValueError as e:
            logger.error(f"GeminiService init failed: {e}")
            reply = _NO_DESCRIPTION_REPLY
        except Exception as e:
            logger.error(f"AI description generation failed: {e}", exc_info=True)
            reply = description  # Fall back to raw description

        return self._reply(
            reply=reply,
            rtype="system",
            intent=ir.intent,
            system=system,
        )

    def _handle_task_lookup(self, ir: IntentResult, accessible: list) -> Response:
        """
        "What system do I use for expense reports?"
        Deterministic keyword match. No AI.
        """
        search_term = ir.task_keyword or ir.raw_query
        matched = AISystemService.find_systems_by_task_keyword(search_term, accessible)

        if not matched:
            return self._reply(
                reply=(
                    f"I couldn't find a system for '{search_term}' in your accessible systems. "
                    "Try rephrasing or contact IT support."
                ),
                rtype="text",
                intent=ir.intent,
            )

        top = matched[:3]  # Surface the top 3 most relevant
        names = ", ".join(s["title"] for s in top)
        reply = f"For '{search_term}', you may want to use: {names}."

        return self._reply(
            reply=reply,
            rtype="systems",
            intent=ir.intent,
            systems=matched[:_MAX_SYSTEMS],
        )

    def _handle_general_help(self, ir: IntentResult, accessible: list) -> Response:
        """
        Catch-all for open-ended questions.
        Single AI call with keyword-matched context (max 10 systems).
        """
        context_systems = AISystemService.get_systems_for_general_help(
            ir.raw_query, accessible, max_systems=10
        )

        try:
            from .gemini import GeminiService
            gemini = GeminiService()
            prompt = AIPrompts.build_general_help_prompt(ir.raw_query, context_systems)
            reply = gemini.generate_general_help(prompt)
        except ValueError as e:
            logger.error(f"GeminiService init failed: {e}")
            reply = (
                "I'm unable to process your request right now. "
                "Please contact IT support for assistance."
            )
        except Exception as e:
            logger.error(f"AI general help failed: {e}", exc_info=True)
            reply = (
                "I'm having trouble answering that. "
                "Please try again or contact IT support."
            )

        return self._reply(
            reply=reply,
            rtype="text",
            intent=ir.intent,
        )

    # ------------------------------------------------------------------ #
    # Response helper                                                      #
    # ------------------------------------------------------------------ #

    @staticmethod
    def _reply(
        reply: str,
        rtype: str,
        intent: str,
        systems: list = None,
        system: dict = None,
    ) -> Response:
        """
        Build a consistent response envelope.

        Always includes all keys so the frontend never needs to guard
        against missing fields.
        """
        return Response({
            "reply":   reply,
            "type":    rtype,
            "systems": systems or [],
            "system":  system or {},
            "intent":  intent,
        })


# ---------------------------------------------------------------------------
# Debug / test view (no auth — for dev only)
# ---------------------------------------------------------------------------

def test_api_key(request):
    """Check API key configuration. Dev/debug only."""
    import os
    from django.conf import settings

    api_key = getattr(settings, "GEMINI_API_KEY", None) or os.getenv("GEMINI_API_KEY")

    return JsonResponse({
        "gemini_api_key_configured": bool(api_key),
        "ai_assistant_in_installed_apps": "ai_assistant" in settings.INSTALLED_APPS,
        "debug_mode": settings.DEBUG,
        "api_key_mask": f"{api_key[:5]}...{api_key[-5:]}" if api_key else None,
    })
