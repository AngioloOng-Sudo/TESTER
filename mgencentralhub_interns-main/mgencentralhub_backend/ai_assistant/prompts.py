# ai_assistant/prompts.py
"""
Prompt templates for AI Employee Assistant (Microbot).

SCOPE: Only two prompts are needed in the hybrid architecture:
  1. build_description_prompt  — for system_description intent
  2. build_general_help_prompt — for general_help intent

All other intents are deterministic (no prompts required).

Token efficiency rules:
  - No full system lists in description prompts
  - General help receives only keyword-matched systems (max 10)
  - Descriptions are capped at 300 chars before being passed to AI
  - No redundant examples or filler text in prompts
"""

from typing import List, Dict

# ---------------------------------------------------------------------------
# Shared no-hallucination rules injected into every prompt
# ---------------------------------------------------------------------------

_STRICT_RULES = """RULES (non-negotiable):
- ONLY use information provided below. Never invent features, URLs, or system names.
- If description is empty or missing, say you have limited information.
- Never mention systems not listed here.
- Keep response under 4 sentences.
- Be professional and concise."""


# ---------------------------------------------------------------------------
# Prompt builders
# ---------------------------------------------------------------------------

class AIPrompts:
    """
    Minimal prompt builders for the two AI-assisted intents.
    """

    @staticmethod
    def build_description_prompt(system_title: str, system_description: str) -> str:
        """
        Build a prompt to expand a system description into plain English.

        AI receives ONLY:
          - system title
          - system description (capped at 300 chars)

        Used by: system_description intent (when description >= 20 chars)

        Token target: ~200 input tokens
        """
        # Cap description to avoid wasting tokens on long descriptions
        capped_description = (system_description or "").strip()[:300]

        return f"""{_STRICT_RULES}

SYSTEM: {system_title}
DESCRIPTION: {capped_description}

Task: Explain what this system does in 2–3 clear sentences that any employee would understand.
Use only the description above. Do not invent capabilities, integrations, or features.
If the description is too short to explain, say: "I have limited information about this system. Please contact IT support."

Response:"""

    @staticmethod
    def build_general_help_prompt(query: str, systems: List[Dict]) -> str:
        """
        Build a prompt for open-ended general help questions.

        AI receives:
          - the user's query
          - only keyword-matched accessible systems (max 10, trimmed fields)

        Used by: general_help intent

        Token target: ~300–500 input tokens depending on system count
        """
        system_lines = []
        for sys in systems[:10]:
            status_tag = " [MAINTENANCE]" if sys.get("isUnderMaintenance") else ""
            desc = (sys.get("description") or "").strip()[:120]
            system_lines.append(f"- {sys.get('title', 'Unknown')}{status_tag}: {desc}")

        systems_block = (
            "AVAILABLE SYSTEMS:\n" + "\n".join(system_lines)
            if system_lines
            else "AVAILABLE SYSTEMS: None matched your query."
        )

        return f"""{_STRICT_RULES}

{systems_block}

USER QUESTION: {query.strip()}

Task: Answer the employee's question using only the systems listed above.
If the question cannot be answered from the data, say so clearly and suggest contacting IT support.
Do not invent system names, features, or URLs.
Keep your response under 5 sentences.

Response:"""
