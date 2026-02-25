# ai_assistant/services.py
"""
Service layer for AI Employee Assistant (Microbot).

ALL methods in this file are deterministic Python.
No AI calls are made here.

Responsibilities:
  - Fetch and format accessible systems for a user
  - Filter systems by department, task keyword, availability
  - Toggle favorites with permission enforcement
  - Build onboarding recommendations
  - Provide keyword-matched context for AI prompts
"""

import logging
from typing import Dict, List, Optional, Tuple

from django.conf import settings
from django.db import transaction

logger = logging.getLogger(__name__)

# Minimum description length to qualify for AI expansion.
# Descriptions shorter than this get a deterministic fallback instead.
MIN_DESCRIPTION_LENGTH_FOR_AI = 20


# ---------------------------------------------------------------------------
# AISystemService
# ---------------------------------------------------------------------------

class AISystemService:
    """Deterministic service for all system-related business logic."""

    # ------------------------------------------------------------------ #
    # System Fetching                                                      #
    # ------------------------------------------------------------------ #

    @staticmethod
    def get_accessible_systems_for_user(user) -> List[Dict]:
        """
        Fetch all systems accessible to the given user.

        Respects:
          - Global vs personal system visibility
          - Personal system ownership (only owner sees their personal systems)
          - RBAC rules enforced by get_accessible_apps()

        Returns a list of normalised system dicts.
        """
        try:
            from inventory.views import get_accessible_apps

            accessible_apps = get_accessible_apps(user)
            logger.info(f"get_accessible_apps returned {len(accessible_apps)} apps for user {user.id}")

            systems = []
            for app in accessible_apps:
                allowed_roles = app.allowed_roles or []
                allowed_departments = app.allowed_departments or []

                # Resolve department slugs → human-readable names
                department_names: List[str] = []
                if allowed_departments:
                    try:
                        from accounts.models import Department
                        depts = Department.objects.filter(slug__in=allowed_departments)
                        department_names = [d.name for d in depts]
                    except Exception as e:
                        logger.warning(f"Could not resolve department names: {e}")
                        department_names = list(allowed_departments)

                category_name = app.category.name if app.category else "General"

                systems.append({
                    "id":                 str(app.id),
                    "title":              app.app_name or "Unnamed System",
                    "description":        (app.description or "").strip(),
                    "department_names":   department_names,
                    "departments":        allowed_departments,
                    "category_name":      category_name,
                    "icon_name":          app.icon_name or "Globe",
                    "color":              app.color or "#3B82F6",
                    "url":                app.app_url or "#",
                    "isActive":           app.is_active,
                    "isUnderMaintenance": app.status == "maintenance",
                    "availability":       app.status or "active",
                    "accessRoles":        allowed_roles,
                    "accessDepartments":  allowed_departments,
                    "is_favorite":        False,
                    "is_personal":        getattr(app, "is_personal", False),
                    "owner_id":           getattr(app, "owner_employee_id", None),
                })

            logger.debug(f"Processed {len(systems)} system dicts for user {user.id}")
            return systems

        except ImportError as e:
            logger.error(f"Cannot import get_accessible_apps: {e}")
            return []
        except Exception as e:
            logger.error(f"Error fetching systems for user {getattr(user, 'id', '?')}: {e}", exc_info=True)
            return []

    # ------------------------------------------------------------------ #
    # System Lookup                                                        #
    # ------------------------------------------------------------------ #

    @staticmethod
    def find_system_by_name(systems: List[Dict], name: str) -> Optional[Dict]:
        """
        Find a system by name using tiered fuzzy matching.

        Tiers (in order):
          1. Exact match (case-insensitive)
          2. System title contains the query
          3. Query contains the system title
          4. Any query word appears in the system title
        """
        if not name:
            return None

        name_lower = name.lower().strip()

        # Tier 1: exact
        for sys in systems:
            if sys.get("title", "").lower() == name_lower:
                return sys

        # Tier 2: title contains query
        for sys in systems:
            if name_lower in sys.get("title", "").lower():
                return sys

        # Tier 3: query contains title
        for sys in systems:
            title_lower = sys.get("title", "").lower()
            if title_lower and title_lower in name_lower:
                return sys

        # Tier 4: word-level partial match
        query_words = [w for w in name_lower.split() if len(w) > 2]
        for sys in systems:
            title_lower = sys.get("title", "").lower()
            if any(w in title_lower for w in query_words):
                return sys

        return None

    # ------------------------------------------------------------------ #
    # Filtering                                                            #
    # ------------------------------------------------------------------ #

    @staticmethod
    def get_unavailable_systems(systems: List[Dict]) -> List[Dict]:
        """
        Return systems that are not fully active:
          - isUnderMaintenance is True, OR
          - availability is not 'active'
        """
        return [
            s for s in systems
            if s.get("isUnderMaintenance") or s.get("availability") not in ("active", None)
        ]

    @staticmethod
    def get_systems_by_department(systems: List[Dict], department_name: str) -> List[Dict]:
        """
        Filter systems by department name (case-insensitive substring match).

        Checks against:
          1. department_names list (human-readable names)
          2. departments list (slugs/IDs)
          3. category_name (fallback for legacy data)
        """
        if not department_name:
            return systems

        dept_lower = department_name.lower().strip()
        matched = []

        for sys in systems:
            # Check human-readable names
            if any(dept_lower in d.lower() for d in sys.get("department_names", [])):
                matched.append(sys)
                continue

            # Check slugs / IDs
            if any(dept_lower == str(d).lower() for d in sys.get("departments", [])):
                matched.append(sys)
                continue

            # Fallback: category
            if dept_lower in sys.get("category_name", "").lower():
                matched.append(sys)

        return matched

    @staticmethod
    def get_user_department_systems(user, systems: List[Dict]) -> Tuple[List[Dict], Optional[str]]:
        """
        Return systems for the user's own department.

        Returns:
            (systems_list, department_name) — department_name is None if not set.
        """
        dept = getattr(user, "department", None)
        if not dept:
            return [], None

        dept_name = dept.name
        return AISystemService.get_systems_by_department(systems, dept_name), dept_name

    @staticmethod
    def find_systems_by_task_keyword(task_keyword: str, systems: List[Dict]) -> List[Dict]:
        """
        Find systems relevant to a task using keyword matching against
        system.title and system.description.

        Scoring:
          - Title match: +3 per keyword
          - Description match: +1 per keyword

        Returns systems sorted by relevance score, highest first.
        Stops words shorter than 3 characters are ignored.
        """
        if not task_keyword:
            return []

        keywords = [
            kw.strip().lower()
            for kw in task_keyword.lower().split()
            if len(kw.strip()) >= 3
        ]
        if not keywords:
            return []

        scored: List[Tuple[int, Dict]] = []

        for sys in systems:
            title = sys.get("title", "").lower()
            description = sys.get("description", "").lower()
            score = 0

            for kw in keywords:
                if kw in title:
                    score += 3
                if kw in description:
                    score += 1

            if score > 0:
                scored.append((score, sys))

        scored.sort(key=lambda x: x[0], reverse=True)
        return [s for _, s in scored]

    @staticmethod
    def get_systems_for_general_help(query: str, systems: List[Dict], max_systems: int = 10) -> List[Dict]:
        """
        Return a small, keyword-matched subset of systems to use as context
        for the general_help AI prompt.

        Extracts meaningful words from the query and scores systems.
        Falls back to the first max_systems if no keyword matches.
        """
        words = [
            w.strip().lower()
            for w in query.split()
            if len(w.strip()) >= 4
        ]

        if not words:
            return systems[:max_systems]

        scored: List[Tuple[int, Dict]] = []
        unmatched: List[Dict] = []

        for sys in systems:
            title = sys.get("title", "").lower()
            description = sys.get("description", "").lower()
            score = sum(
                (3 if w in title else 0) + (1 if w in description else 0)
                for w in words
            )
            if score > 0:
                scored.append((score, sys))
            else:
                unmatched.append(sys)

        scored.sort(key=lambda x: x[0], reverse=True)
        matched = [s for _, s in scored]

        # If we have fewer than max_systems matched, pad with unmatched
        if len(matched) < max_systems:
            matched += unmatched[: max_systems - len(matched)]

        return matched[:max_systems]

    # ------------------------------------------------------------------ #
    # Favorites                                                            #
    # ------------------------------------------------------------------ #

    @staticmethod
    def toggle_favorite(user, system_id: str) -> Tuple[bool, Optional[bool], Optional[str]]:
        """
        Toggle a system as a favorite for the given user.

        Enforces:
          - System must exist
          - System must be in user's accessible systems
          - Personal systems owned by other users are denied
          - Uses transaction.atomic()

        Returns:
            (success, is_favorited, error_message)
            success      : True if the DB operation completed
            is_favorited : True = just added, False = just removed, None = error
            error_message: Human-readable error if success is False
        """
        try:
            from inventory.models import App, FavoriteApp
            from inventory.views import get_accessible_apps

            # Fetch the app
            try:
                app = App.objects.get(pk=system_id)
            except App.DoesNotExist:
                return False, None, "System not found."

            # Personal system owned by someone else
            if app.is_personal and app.owner_employee_id != user.id:
                return False, None, "You do not have permission to favorite this personal system."

            # Verify the app is accessible to this user
            accessible_ids = {str(a.id) for a in get_accessible_apps(user)}
            if str(app.id) not in accessible_ids:
                return False, None, "You do not have access to this system."

            with transaction.atomic():
                existing = FavoriteApp.objects.filter(user=user, app=app).first()
                if existing:
                    existing.delete()
                    logger.info(f"User {user.id} removed system {app.id} from favorites")
                    return True, False, None
                else:
                    FavoriteApp.objects.create(user=user, app=app)
                    logger.info(f"User {user.id} added system {app.id} to favorites")
                    return True, True, None

        except Exception as e:
            logger.error(
                f"toggle_favorite error for user {getattr(user, 'id', '?')}: {e}",
                exc_info=True,
            )
            return False, None, "An unexpected error occurred while updating favorites."

    # ------------------------------------------------------------------ #
    # Onboarding                                                          #
    # ------------------------------------------------------------------ #

    @staticmethod
    def get_onboarding_recommendations(user, systems: List[Dict]) -> List[Dict]:
        """
        Return recommended systems for a new employee.

        Scoring:
          - Department match: +3
          - Active system: +1
          - Essential keyword in title: +1
          - Under maintenance: -2

        Returns top N systems sorted by score.
        """
        if not systems:
            return []

        user_dept_name: Optional[str] = None
        dept = getattr(user, "department", None)
        if dept:
            user_dept_name = dept.name.lower() if dept.name else None

        essential_keywords = {
            "hr", "payroll", "email", "calendar", "messaging",
            "directory", "attendance", "leave", "helpdesk",
        }

        scored: List[Tuple[int, Dict]] = []

        for sys in systems:
            score = 0

            if user_dept_name:
                dept_names = [d.lower() for d in sys.get("department_names", [])]
                if any(user_dept_name in d or d in user_dept_name for d in dept_names):
                    score += 3

            if sys.get("isActive"):
                score += 1

            if sys.get("isUnderMaintenance"):
                score -= 2

            title_lower = sys.get("title", "").lower()
            if any(kw in title_lower for kw in essential_keywords):
                score += 1

            if score > 0:
                scored.append((score, sys))

        scored.sort(key=lambda x: x[0], reverse=True)

        max_recs = (
            getattr(settings, "AI_ASSISTANT_CONFIG", {})
            .get("MAX_ONBOARDING_RECOMMENDATIONS", 5)
        )
        return [s for _, s in scored[:max_recs]]

    # ------------------------------------------------------------------ #
    # Description helpers                                                 #
    # ------------------------------------------------------------------ #

    @staticmethod
    def description_qualifies_for_ai(description: str) -> bool:
        """
        Return True if the description is long enough to warrant an AI call.
        Descriptions shorter than MIN_DESCRIPTION_LENGTH_FOR_AI chars get
        a deterministic fallback instead.
        """
        return bool(description and len(description.strip()) >= MIN_DESCRIPTION_LENGTH_FOR_AI)
