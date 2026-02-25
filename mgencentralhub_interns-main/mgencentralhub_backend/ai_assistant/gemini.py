# ai_assistant/gemini.py
"""
Gemini API wrapper for AI Employee Assistant (Microbot).

SCOPE: AI is used ONLY for:
  1. system_description  — expand a system's description into plain English
  2. general_help        — open-ended questions that need conversational answers

AI is NEVER used for:
  - Intent classification (handled by IntentRouter)
  - Filtering systems
  - Access control
  - Favorites
  - Maintenance checks
  - Department logic
"""

import logging
import os
import time
from typing import Optional

import requests
from django.conf import settings

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

_DEFAULT_RETRY_ATTEMPTS = 3
_DEFAULT_BACKOFF_BASE = 1.5   # seconds — doubles each retry
_DEFAULT_TIMEOUT = 20         # seconds per request
_MAX_OUTPUT_TOKENS = 500      # hard cap across all AI calls

_FALLBACK_DESCRIPTION = (
    "I have limited information about this system. "
    "Please contact IT support for more details."
)
_FALLBACK_GENERAL = (
    "I'm having trouble answering that right now. "
    "Please try again or contact IT support if the issue persists."
)


# ---------------------------------------------------------------------------
# GeminiService
# ---------------------------------------------------------------------------

class GeminiService:
    """
    Minimal Gemini wrapper.

    Exposes only two public methods:
      - generate_explanation(prompt) → used for system_description
      - generate_general_help(prompt) → used for general_help

    Both methods:
      - Retry with exponential backoff on 429 / 5xx
      - Time out after _DEFAULT_TIMEOUT seconds
      - Return a safe fallback string on any unrecoverable error
      - Never raise exceptions to the caller
    """

    def __init__(self):
        api_key = getattr(settings, "GEMINI_API_KEY", None) or os.getenv("GEMINI_API_KEY")

        if not api_key:
            logger.error("GEMINI_API_KEY not configured")
            raise ValueError(
                "GEMINI_API_KEY not found. "
                "Set it in your .env file: GEMINI_API_KEY=your_key_here"
            )

        self.api_key = api_key
        self.model_id = "gemini-2.0-flash-001"
        self.base_url = (
            f"https://generativelanguage.googleapis.com/v1beta/models"
            f"/{self.model_id}:generateContent"
        )

        logger.info(f"GeminiService initialised | model={self.model_id}")

    # ------------------------------------------------------------------ #
    # Public API                                                           #
    # ------------------------------------------------------------------ #

    def generate_explanation(self, prompt: str) -> str:
        """
        Generate a plain-English explanation of a system.
        Used exclusively for: system_description intent.

        Returns a safe fallback string on any failure.
        """
        result = self._call_with_retry(
            prompt=prompt,
            max_tokens=400,
            temperature=0.15,
            fallback=_FALLBACK_DESCRIPTION,
            label="generate_explanation",
        )
        return result

    def generate_general_help(self, prompt: str) -> str:
        """
        Generate a conversational help response.
        Used exclusively for: general_help intent.

        Returns a safe fallback string on any failure.
        """
        result = self._call_with_retry(
            prompt=prompt,
            max_tokens=500,
            temperature=0.2,
            fallback=_FALLBACK_GENERAL,
            label="generate_general_help",
        )
        return result

    # ------------------------------------------------------------------ #
    # Internal helpers                                                     #
    # ------------------------------------------------------------------ #

    def _call_with_retry(
        self,
        prompt: str,
        max_tokens: int,
        temperature: float,
        fallback: str,
        label: str,
    ) -> str:
        """
        Call Gemini with exponential backoff retry logic.

        Retries on:
          - HTTP 429 (rate limit)
          - HTTP 500 / 502 / 503 / 504 (server errors)
          - Connection / timeout errors

        Does NOT retry on:
          - HTTP 400 (bad request — our prompt is malformed, retrying won't help)
          - HTTP 401 / 403 (auth errors)
        """
        attempt = 0
        last_error: Optional[Exception] = None

        while attempt < _DEFAULT_RETRY_ATTEMPTS:
            attempt += 1
            wait = _DEFAULT_BACKOFF_BASE ** (attempt - 1)  # 1s, 1.5s, 2.25s

            try:
                text = self._make_request(prompt, max_tokens, temperature)
                if text:
                    return text
                logger.warning(f"[{label}] Gemini returned empty text on attempt {attempt}")

            except requests.exceptions.Timeout:
                last_error = Exception("Gemini request timed out")
                logger.warning(f"[{label}] Timeout on attempt {attempt}")

            except requests.exceptions.HTTPError as e:
                status_code = e.response.status_code if e.response is not None else 0
                last_error = e

                if status_code in (429, 500, 502, 503, 504):
                    logger.warning(
                        f"[{label}] HTTP {status_code} on attempt {attempt}, "
                        f"retrying in {wait:.1f}s"
                    )
                else:
                    # Non-retryable error — break immediately
                    logger.error(f"[{label}] Non-retryable HTTP {status_code}: {e}")
                    break

            except requests.exceptions.RequestException as e:
                last_error = e
                logger.warning(f"[{label}] Request error on attempt {attempt}: {e}")

            except Exception as e:
                last_error = e
                logger.error(f"[{label}] Unexpected error on attempt {attempt}: {e}")
                break  # Unknown errors are non-retryable

            if attempt < _DEFAULT_RETRY_ATTEMPTS:
                logger.debug(f"[{label}] Waiting {wait:.1f}s before retry {attempt + 1}")
                time.sleep(wait)

        logger.error(
            f"[{label}] All {_DEFAULT_RETRY_ATTEMPTS} attempts failed. "
            f"Last error: {last_error}. Returning fallback."
        )
        return fallback

    def _make_request(self, prompt: str, max_tokens: int, temperature: float) -> str:
        """
        Make a single synchronous request to the Gemini REST API.

        Returns the extracted text string, or empty string if response is empty.
        Raises requests exceptions for the caller to handle.
        """
        # Hard cap — never exceed project limit regardless of caller
        safe_tokens = min(max_tokens, _MAX_OUTPUT_TOKENS)

        payload = {
            "contents": [
                {
                    "role": "user",
                    "parts": [{"text": prompt}],
                }
            ],
            "generationConfig": {
                "temperature": temperature,
                "top_p": 0.8,
                "maxOutputTokens": safe_tokens,
            },
            "safetySettings": [
                {"category": "HARM_CATEGORY_HARASSMENT",        "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                {"category": "HARM_CATEGORY_HATE_SPEECH",       "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
                {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
            ],
        }

        response = requests.post(
            f"{self.base_url}?key={self.api_key}",
            headers={"Content-Type": "application/json"},
            json=payload,
            timeout=_DEFAULT_TIMEOUT,
        )
        response.raise_for_status()

        data = response.json()
        candidates = data.get("candidates", [])

        if candidates:
            parts = candidates[0].get("content", {}).get("parts", [])
            if parts:
                text = parts[0].get("text", "").strip()
                return text

        return ""
