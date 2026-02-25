# ai_assistant/intent_router.py
"""
Deterministic intent router for the AI Employee Assistant (Microbot).

NO AI calls are made here. All routing is pure Python using regex,
keyword detection, and priority-ordered pattern matching.

Intent priority order (first match wins):
  1.  replay_onboarding    — must come before onboarding
  2.  favorite_add
  3.  favorite_remove
  4.  unavailable_systems
  5.  department_self       — "my department" phrases
  6.  department_specific   — named department
  7.  system_access         — "give me / open / access [system]"
  8.  system_description    — "what does X do / explain X"
  9.  system_status         — "is X down / working"
  10. task_lookup           — "what system for [task]"
  11. general_help          — catch-all
"""

import re
import logging
from dataclasses import dataclass, field
from typing import Optional

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Result dataclass
# ---------------------------------------------------------------------------

@dataclass
class IntentResult:
    """Structured result from the intent router."""
    intent: str
    system_name: Optional[str] = None        # Raw extracted system name (if any)
    department_name: Optional[str] = None    # Raw extracted department name (if any)
    task_keyword: Optional[str] = None       # Raw task description for task_lookup
    raw_query: str = ""

    def __repr__(self):
        return (
            f"IntentResult(intent={self.intent!r}, system={self.system_name!r}, "
            f"dept={self.department_name!r}, task={self.task_keyword!r})"
        )


# ---------------------------------------------------------------------------
# Pattern library
# ---------------------------------------------------------------------------

# ── Replay onboarding ───────────────────────────────────────────────────────
_REPLAY_ONBOARDING_PATTERNS = re.compile(
    r"""
    \b(
        replay|restart|redo|re-do|show\s+again|start\s+again|
        reset\s+onboarding|re-?run\s+onboarding|
        show\s+(me\s+)?onboarding(\s+again)?|
        onboarding\s+(again|tutorial|walkthrough|tour)
    )\b
    """,
    re.IGNORECASE | re.VERBOSE,
)

# ── Favorite add ────────────────────────────────────────────────────────────
_FAVORITE_ADD_PATTERNS = re.compile(
    r"""
    \b(
        add\s+(?P<system>.+?)\s+to\s+(my\s+)?favorites?|
        save\s+.+\s+to\s+(my\s+)?favorites?|
        favorite\s+the\s+|
        favourite\s+the\s+|
        mark\s+.+\s+as\s+(a\s+)?favorites?|
        pin\s+.+\s+to\s+(my\s+)?favorites?
    )\b
    """,
    re.IGNORECASE | re.VERBOSE,
)

# ── Favorite remove ─────────────────────────────────────────────────────────
_FAVORITE_REMOVE_PATTERNS = re.compile(
    r"""
    \b(
        remove\s+.+\s+from\s+(my\s+)?favorites?|
        delete\s+.+\s+from\s+(my\s+)?favorites?|
        unfavorite\s+|
        unfavourite\s+|
        unpin\s+.+\s+from\s+(my\s+)?favorites?|
        unmark\s+.+\s+(as\s+)?(a\s+)?favorites?
    )\b
    """,
    re.IGNORECASE | re.VERBOSE,
)

# ── Unavailable / maintenance ───────────────────────────────────────────────
_UNAVAILABLE_PATTERNS = re.compile(
    r"""
    \b(
        unavailable|under\s+maintenance|maintenance\s+mode|
        offline|not\s+working|broken\s+systems?|
        what(?:'s|\s+is)\s+(down|broken|unavailable|offline)|
        which\s+systems?\s+(is|are)\s+(down|broken|unavailable|offline|not\s+working)|
        systems?\s+(under\s+)?maintenance|
        down\s+systems?|
        inaccessible\s+systems?
    )\b
    """,
    re.IGNORECASE | re.VERBOSE,
)

# ── Department self ("my department") ──────────────────────────────────────
_DEPT_SELF_PATTERNS = re.compile(
    r"""
    \b(
        my\s+department|
        my\s+team|
        my\s+division|
        systems?\s+for\s+my\s+(department|team|division)|
        tools?\s+for\s+my\s+(department|team)|
        what\s+does\s+my\s+(department|team)\s+use|
        what\s+systems?\s+does\s+my\s+(department|team)|
        show\s+my\s+(department|team)\s+systems?
    )\b
    """,
    re.IGNORECASE | re.VERBOSE,
)

# ── Department specific (named dept) ───────────────────────────────────────
# We extract the department name separately; the pattern just detects the intent.
_DEPT_SPECIFIC_PATTERNS = re.compile(
    r"""
    \b(
        systems?\s+(for|used?\s+by|in|from)\s+(?:the\s+)?(?P<dept1>[\w\s]+?)\s+(department|dept|team|division)|
        what\s+systems?\s+does\s+(?:the\s+)?(?P<dept2>[\w\s]+?)\s+(department|dept|team|division|use)|
        show\s+(?:me\s+)?(?:the\s+)?(?P<dept3>[\w\s]+?)\s+(department|dept|team)?\s+systems?|
        (?P<dept4>[\w\s]+?)\s+(department|dept|team)\s+systems?|
        tools?\s+(for|used?\s+by)\s+(?:the\s+)?(?P<dept5>[\w\s]+?)\s+(department|dept|team)
    )\b
    """,
    re.IGNORECASE | re.VERBOSE,
)

# Simpler extractor for department name after "for/from/in/by/does" keywords
_DEPT_NAME_EXTRACTOR = re.compile(
    r"""
    (?:
        (?:systems?|tools?)\s+(?:for|from|in|used?\s+by)\s+(?:the\s+)?|
        what\s+(?:systems?|tools?)\s+does\s+(?:the\s+)?|
        show\s+(?:me\s+)?(?:the\s+)?
    )
    (?P<dept>[A-Za-z][\w\s]{1,30}?)
    \s+(?:department|dept|team|division|use|systems?|tools?)
    """,
    re.IGNORECASE | re.VERBOSE,
)

# ── System access ───────────────────────────────────────────────────────────
_SYSTEM_ACCESS_PATTERNS = re.compile(
    r"""
    \b(
        give\s+me\s+(the\s+)?|
        open\s+(the\s+)?|
        access\s+(the\s+)?|
        launch\s+(the\s+)?|
        go\s+to\s+(the\s+)?|
        take\s+me\s+to\s+(the\s+)?|
        i\s+need\s+(the\s+)?|
        load\s+(the\s+)?|
        navigate\s+to\s+(the\s+)?
    )
    (?P<system>[\w\s\-\/]{2,40}?)
    \s*(?:system|tool|app|portal|platform|module)?
    $
    """,
    re.IGNORECASE | re.VERBOSE,
)

# ── System description ──────────────────────────────────────────────────────
_SYSTEM_DESC_PATTERNS = re.compile(
    r"""
    \b(
        what\s+(does|is|can)\s+.+\s+(do|for|used?\s+for)|
        explain\s+(the\s+)?|
        describe\s+(the\s+)?|
        tell\s+me\s+about\s+(the\s+)?|
        what\s+is\s+.+\s+used\s+for|
        how\s+does\s+.+\s+work|
        what\s+are\s+the\s+features\s+of|
        give\s+me\s+(more\s+)?info\s+(on|about)\s+(the\s+)?
    )\b
    """,
    re.IGNORECASE | re.VERBOSE,
)

# ── System status ───────────────────────────────────────────────────────────
_SYSTEM_STATUS_PATTERNS = re.compile(
    r"""
    \b(
        is\s+.+\s+(down|up|working|available|accessible|running|broken|online|offline)|
        status\s+of\s+(the\s+)?|
        check\s+(the\s+)?status|
        is\s+(the\s+)?.+\s+system\s+(working|available|up|down)|
        can\s+i\s+access\s+(the\s+)?
    )\b
    """,
    re.IGNORECASE | re.VERBOSE,
)

# ── Task lookup ─────────────────────────────────────────────────────────────
_TASK_LOOKUP_PATTERNS = re.compile(
    r"""
    \b(
        what\s+system\s+(do\s+i\s+use|should\s+i\s+use|handles?|manages?|is\s+used)\s+(for|to)|
        which\s+system\s+(do\s+i\s+use|should\s+i\s+use|handles?|manages?)\s+(for|to)|
        where\s+do\s+i\s+(submit|file|log|manage|track|process|request|enter|upload|view|check)\b|
        what\s+tool\s+(do\s+i\s+use|should\s+i\s+use|handles?)\s+(for|to)|
        how\s+do\s+i\s+(submit|file|log|manage|track|process|request|enter|upload|view|check)\b|
        system\s+for\s+(?:managing|handling|processing|tracking|submitting|filing)
    )\b
    """,
    re.IGNORECASE | re.VERBOSE,
)

# ── Onboarding ──────────────────────────────────────────────────────────────
_ONBOARDING_PATTERNS = re.compile(
    r"""
    \b(
        i(?:'m|\s+am)\s+new|
        new\s+(employee|hire|staff|joiner|member)|
        just\s+(joined|started)|
        onboarding|
        getting\s+started|
        what\s+should\s+i\s+(use|start\s+with)|
        where\s+do\s+i\s+start|
        first\s+day|
        recently\s+(joined|hired|started)
    )\b
    """,
    re.IGNORECASE | re.VERBOSE,
)


# ---------------------------------------------------------------------------
# Name extractors
# ---------------------------------------------------------------------------

def _extract_system_name_from_access(query: str) -> Optional[str]:
    """
    Extract system name from access-style queries.
    e.g. "Give me the Payroll System" → "Payroll"
         "Open the deployment tool"   → "deployment"
    """
    # Strip leading action phrases
    cleaned = re.sub(
        r"^(give\s+me|open|access|launch|go\s+to|take\s+me\s+to|i\s+need|load|navigate\s+to)\s+(the\s+)?",
        "",
        query.strip(),
        flags=re.IGNORECASE,
    )
    # Strip trailing noise words
    cleaned = re.sub(
        r"\s*(system|tool|app|portal|platform|module|page)\s*$",
        "",
        cleaned,
        flags=re.IGNORECASE,
    ).strip()
    return cleaned if cleaned else None


def _extract_system_name_from_description(query: str) -> Optional[str]:
    """
    Extract system name from description/explain queries.
    e.g. "What does the Payroll System do?" → "Payroll"
         "Explain the Deployment Tool"       → "Deployment"
    """
    patterns = [
        r"what\s+(?:does|is|can)\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)\s+(?:do|system|tool|app|used?\s+for)",
        r"explain\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)(?:\s+system|\s+tool|\s+app)?$",
        r"describe\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)(?:\s+system|\s+tool|\s+app)?$",
        r"tell\s+me\s+about\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)(?:\s+system|\s+tool|\s+app)?$",
        r"how\s+does\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)\s+work",
        r"give\s+me\s+(?:more\s+)?info\s+(?:on|about)\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)(?:\s+system|\s+tool)?$",
        r"what\s+is\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)\s+used\s+for",
    ]
    for pattern in patterns:
        m = re.search(pattern, query.strip(), re.IGNORECASE)
        if m:
            name = m.group("name").strip()
            name = re.sub(r"\s*(system|tool|app|portal|platform|module)$", "", name, flags=re.IGNORECASE).strip()
            if name:
                return name
    return None


def _extract_system_name_from_status(query: str) -> Optional[str]:
    """
    Extract system name from status queries.
    e.g. "Is the Payroll system down?" → "Payroll"
    """
    patterns = [
        r"is\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)\s+(?:system\s+)?(?:down|up|working|available|accessible|running|broken|online|offline)",
        r"status\s+of\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)(?:\s+system)?$",
        r"can\s+i\s+access\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)(?:\s+system)?$",
    ]
    for pattern in patterns:
        m = re.search(pattern, query.strip(), re.IGNORECASE)
        if m:
            name = m.group("name").strip()
            name = re.sub(r"\s*(system|tool|app|portal|platform|module)$", "", name, flags=re.IGNORECASE).strip()
            if name:
                return name
    return None


def _extract_system_name_from_favorite(query: str) -> Optional[str]:
    """
    Extract system name from favorite add/remove queries.
    e.g. "Add Payroll to my favorites"    → "Payroll"
         "Remove Deployment from favorites" → "Deployment"
    """
    patterns = [
        r"(?:add|save|pin|mark)\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)\s+(?:to|as)\s+(?:my\s+)?favou?rites?",
        r"(?:remove|delete|unpin|unmark|unfavou?rite)\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)\s+from\s+(?:my\s+)?favou?rites?",
        r"favou?rite\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)(?:\s+system|\s+tool|\s+app)?$",
        r"unfavou?rite\s+(?:the\s+)?(?P<name>[\w\s\-\/]{2,40?}?)(?:\s+system|\s+tool|\s+app)?$",
    ]
    for pattern in patterns:
        m = re.search(pattern, query.strip(), re.IGNORECASE)
        if m:
            name = m.group("name").strip()
            name = re.sub(r"\s*(system|tool|app|portal|platform|module)$", "", name, flags=re.IGNORECASE).strip()
            if name:
                return name
    return None


def _extract_department_name(query: str) -> Optional[str]:
    """
    Extract department name from department-specific queries.
    e.g. "What systems does Finance use?"  → "Finance"
         "Show me HR department systems"    → "HR"
    """
    m = _DEPT_NAME_EXTRACTOR.search(query)
    if m:
        dept = m.group("dept").strip()
        # Remove trailing noise
        dept = re.sub(r"\s*(department|dept|team|division|systems?|tools?|use|uses?)$", "", dept, flags=re.IGNORECASE).strip()
        if dept and len(dept) >= 2:
            return dept

    # Fallback: try to find known patterns
    fallback_patterns = [
        r"(?:for|from|in)\s+(?:the\s+)?(?P<dept>[A-Z][\w\s]{1,25}?)\s+(?:department|dept|team)",
        r"(?P<dept>[A-Z][\w\s]{1,25}?)\s+(?:department|dept|team)\s+(?:systems?|tools?|use)",
        r"what\s+(?:systems?|tools?)\s+does\s+(?:the\s+)?(?P<dept>[\w\s]{2,25}?)\s+(?:use|team|dept|department)",
    ]
    for pat in fallback_patterns:
        m2 = re.search(pat, query, re.IGNORECASE)
        if m2:
            dept = m2.group("dept").strip()
            if dept and len(dept) >= 2:
                return dept
    return None


def _extract_task_keyword(query: str) -> Optional[str]:
    """
    Extract the task description from task lookup queries.
    e.g. "What system do I use for expense reports?" → "expense reports"
         "Where do I submit timesheets?"              → "submit timesheets"
    """
    patterns = [
        r"(?:for|to)\s+(?P<task>[\w\s\-]{3,60}?)(?:\?|$)",
        r"(?:submit|file|log|manage|track|process|request|enter|upload|view|check)\s+(?P<task>[\w\s\-]{3,60}?)(?:\?|$)",
        r"system\s+for\s+(?P<task>[\w\s\-]{3,60}?)(?:\?|$)",
    ]
    for pattern in patterns:
        m = re.search(pattern, query.strip(), re.IGNORECASE)
        if m:
            task = m.group("task").strip().rstrip("?").strip()
            if task and len(task) >= 3:
                return task
    return None


# ---------------------------------------------------------------------------
# IntentRouter
# ---------------------------------------------------------------------------

class IntentRouter:
    """
    Deterministic intent router. No AI calls. No external dependencies.

    All routing uses regex and keyword pattern matching.
    Priority order is enforced top-to-bottom in route().
    """

    def route(self, query: str) -> IntentResult:
        """
        Route a user query to the correct intent.

        Args:
            query: Raw user query string

        Returns:
            IntentResult with intent and any extracted entities
        """
        q = query.strip()
        q_lower = q.lower()

        logger.debug(f"IntentRouter.route() called with: {q!r}")

        # ── 1. Replay onboarding (must be before onboarding) ────────────────
        if _REPLAY_ONBOARDING_PATTERNS.search(q):
            logger.debug("Intent matched: replay_onboarding")
            return IntentResult(intent="replay_onboarding", raw_query=q)

        # ── 2. Favorite add ─────────────────────────────────────────────────
        match = _FAVORITE_ADD_PATTERNS.search(query)
        if match:
            system_name = match.group("system")
            return IntentResult(
                intent="favorite_add",
                system_name=system_name.strip(),
                raw_query=query
    )

        # ── 3. Favorite remove ──────────────────────────────────────────────
        if _FAVORITE_REMOVE_PATTERNS.search(q):
            system_name = _extract_system_name_from_favorite(q)
            logger.debug(f"Intent matched: favorite_remove | system={system_name!r}")
            return IntentResult(intent="favorite_remove", system_name=system_name, raw_query=q)

        # ── 4. Unavailable / maintenance ────────────────────────────────────
        if _UNAVAILABLE_PATTERNS.search(q):
            logger.debug("Intent matched: unavailable_systems")
            return IntentResult(intent="unavailable_systems", raw_query=q)

        # ── 5. Department self ───────────────────────────────────────────────
        if _DEPT_SELF_PATTERNS.search(q):
            logger.debug("Intent matched: department_self")
            return IntentResult(intent="department_self", raw_query=q)

        # ── 6. Department specific ───────────────────────────────────────────
        if _DEPT_SPECIFIC_PATTERNS.search(q):
            dept_name = _extract_department_name(q)
            logger.debug(f"Intent matched: department_specific | dept={dept_name!r}")
            return IntentResult(intent="department_specific", department_name=dept_name, raw_query=q)

        # ── 7. System access ─────────────────────────────────────────────────
        if _SYSTEM_ACCESS_PATTERNS.search(q):
            system_name = _extract_system_name_from_access(q)
            logger.debug(f"Intent matched: system_access | system={system_name!r}")
            return IntentResult(intent="system_access", system_name=system_name, raw_query=q)

        # ── 8. System description ────────────────────────────────────────────
        if _SYSTEM_DESC_PATTERNS.search(q):
            system_name = _extract_system_name_from_description(q)
            logger.debug(f"Intent matched: system_description | system={system_name!r}")
            return IntentResult(intent="system_description", system_name=system_name, raw_query=q)

        # ── 9. System status ─────────────────────────────────────────────────
        if _SYSTEM_STATUS_PATTERNS.search(q):
            system_name = _extract_system_name_from_status(q)
            logger.debug(f"Intent matched: system_status | system={system_name!r}")
            return IntentResult(intent="system_status", system_name=system_name, raw_query=q)

        # ── 10. Task lookup ──────────────────────────────────────────────────
        if _TASK_LOOKUP_PATTERNS.search(q):
            task_keyword = _extract_task_keyword(q)
            logger.debug(f"Intent matched: task_lookup | task={task_keyword!r}")
            return IntentResult(intent="task_lookup", task_keyword=task_keyword, raw_query=q)

        # ── 11. Onboarding ───────────────────────────────────────────────────
        if _ONBOARDING_PATTERNS.search(q):
            logger.debug("Intent matched: onboarding")
            return IntentResult(intent="onboarding", raw_query=q)

        # ── 12. General help (catch-all) ─────────────────────────────────────
        logger.debug("Intent matched: general_help (catch-all)")
        return IntentResult(intent="general_help", raw_query=q)
