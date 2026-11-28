"""LLM audit providers. All return a validated ``SemiconductorEntityAudit`` or None.

- ``ollama``: free, local (e.g. qwen2.5:7b on your own GPU). Uses Ollama's
              JSON-schema structured output.
- ``claude``: paid Claude API, optional. Imported lazily so the ``anthropic``
              package is only needed when this provider is used.

``rules`` (no LLM) is handled by the orchestrator via the gazetteer.
"""

from __future__ import annotations

import logging
import os
from typing import Protocol

import requests
from pydantic import ValidationError

from .schema import AUDIT_SYSTEM_PROMPT, NewsItem, SemiconductorEntityAudit

log = logging.getLogger("nss_pipeline")

DEFAULT_OLLAMA_HOST = "http://localhost:11434"
DEFAULT_OLLAMA_MODEL = "qwen2.5:7b"
DEFAULT_CLAUDE_MODEL = "claude-haiku-5-5"

PROVIDERS = ("auto", "rules", "ollama", "claude")


class Auditor(Protocol):
    name: str

    def audit(self, item: NewsItem) -> SemiconductorEntityAudit | None: ...


def _user_content(item: NewsItem) -> str:
    return f"Headline: {item.title}\nArticle: {item.snippet or item.title}\nSource: {item.source}"


def _accept(audit: SemiconductorEntityAudit) -> SemiconductorEntityAudit | None:
    if not (audit.is_semiconductor and audit.is_malaysian_location):
        log.info("Not a Malaysian semiconductor facility; skipping.")
        return None
    return audit


class OllamaAuditor:
    name = "ollama"

    def __init__(self, host: str, model: str) -> None:
        self.host = host.rstrip("/")
        self.model = model
        self.schema = SemiconductorEntityAudit.model_json_schema()

    @staticmethod
    def available(host: str, model: str) -> tuple[bool, str]:
        try:
            res = requests.get(f"{host.rstrip('/')}/api/tags", timeout=3)
            res.raise_for_status()
        except requests.RequestException:
            return False, f"Ollama is not running at {host} (start it with `ollama serve`)"
        names = {m.get("name", "") for m in res.json().get("models", [])}
        if model not in names and f"{model}:latest" not in names:
            return False, f"Ollama model {model!r} not pulled (run `ollama pull {model}`)"
        return True, ""

    def audit(self, item: NewsItem) -> SemiconductorEntityAudit | None:
        body = {
            "model": self.model,
            "stream": False,
            "format": self.schema,
            "options": {"temperature": 0},
            "messages": [
                {"role": "system", "content": AUDIT_SYSTEM_PROMPT},
                {"role": "user", "content": _user_content(item) + "\n\nReply with JSON matching the schema."},
            ],
        }
        try:
            res = requests.post(f"{self.host}/api/chat", json=body, timeout=180)
            res.raise_for_status()
            content = res.json()["message"]["content"]
            return _accept(SemiconductorEntityAudit.model_validate_json(content))
        except (requests.RequestException, KeyError, ValueError, ValidationError) as exc:
            log.warning("Ollama audit failed for %r: %s", item.title[:60], exc)
            return None


class ClaudeAuditor:
    name = "claude"

    def __init__(self, model: str) -> None:
        import anthropic  # lazy: optional dependency

        self._anthropic = anthropic
        self.model = model
        self.client = anthropic.Anthropic(max_retries=4)

    def audit(self, item: NewsItem) -> SemiconductorEntityAudit | None:
        a = self._anthropic
        try:
            response = self.client.messages.parse(
                model=self.model,
                max_tokens=4096,
                system=[{"type": "text", "text": AUDIT_SYSTEM_PROMPT, "cache_control": {"type": "ephemeral"}}],
                messages=[{"role": "user", "content": _user_content(item)}],
                output_config={"effort": "low"},
                output_format=SemiconductorEntityAudit,
            )
        except a.AuthenticationError:
            raise
        except (a.APIStatusError, a.APIConnectionError) as exc:
            log.error("Claude error for %r (after retries): %s", item.title[:60], exc)
            return None
        if response.stop_reason == "refusal" or response.parsed_output is None:
            log.warning("No usable Claude audit for %r (stop_reason=%s)", item.title[:60], response.stop_reason)
            return None
        return _accept(response.parsed_output)


def select_auditor(provider: str) -> Auditor | None:
    """Return an LLM auditor, or None for the rules-only (no LLM) mode."""
    host = os.environ.get("OLLAMA_HOST") or DEFAULT_OLLAMA_HOST
    ollama_model = os.environ.get("OLLAMA_MODEL") or DEFAULT_OLLAMA_MODEL

    if provider == "rules":
        return None
    if provider == "claude":
        if not os.environ.get("ANTHROPIC_API_KEY"):
            raise SystemExit("AUDIT_PROVIDER=claude requires ANTHROPIC_API_KEY.")
        return ClaudeAuditor(os.environ.get("CLAUDE_MODEL") or DEFAULT_CLAUDE_MODEL)
    if provider == "ollama":
        ok, why = OllamaAuditor.available(host, ollama_model)
        if not ok:
            raise SystemExit(why)
        return OllamaAuditor(host, ollama_model)

    # auto: free local LLM first, then Claude if a key exists, else rules.
    ok, why = OllamaAuditor.available(host, ollama_model)
    if ok:
        return OllamaAuditor(host, ollama_model)
    log.info("%s.", why)
    if os.environ.get("ANTHROPIC_API_KEY"):
        return ClaudeAuditor(os.environ.get("CLAUDE_MODEL") or DEFAULT_CLAUDE_MODEL)
    log.info("No LLM available; using free rule-based matching.")
    return None
