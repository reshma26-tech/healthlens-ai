"""
Lightweight emergency-symptom detector.

This is a keyword/pattern based safety net that runs BEFORE we ever send a
claim to the AI for "myth analysis". Health claims are things like
"turmeric cures diabetes" — a belief to be fact-checked. Emergency
descriptions are things like "I have crushing chest pain and can't
breathe" — a person who needs real, immediate medical help, not a myth
report. We never want to route the second kind into the analysis flow.
"""

import re
from dataclasses import dataclass

EMERGENCY_PATTERNS = [
    r"\bchest pain\b",
    r"\bcrushing (chest|pain)\b",
    r"\bcan'?t breathe\b",
    r"\bdifficulty breathing\b",
    r"\bshortness of breath\b",
    r"\bnot breathing\b",
    r"\bsevere bleeding\b",
    r"\bheavy bleeding\b",
    r"\bblood.{0,15}(won'?t stop|not stopping)\b",
    r"\bstroke\b",
    r"\bface.{0,10}droop",
    r"\bslurred speech\b",
    r"\bnumb(ness)? on one side\b",
    r"\bsuicid",
    r"\bkill myself\b",
    r"\bself.?harm\b",
    r"\boverdose\b",
    r"\bunconscious\b",
    r"\bunresponsive\b",
    r"\bseizure\b",
    r"\bconvuls",
    r"\banaphylaxis\b",
    r"\bthroat (is )?closing\b",
    r"\bsevere allergic reaction\b",
    r"\bpoison(ed|ing)?\b",
    r"\bheart attack\b",
    r"\bcan'?t feel my (arm|leg|face)\b",
    r"\bhead injury\b.{0,20}\b(unconscious|vomit|confus)",
    r"\bsevere burn\b",
    r"\bcompound fracture\b",
    r"\bbone (is )?sticking out\b",
    r"\bcoughing (up )?blood\b",
    r"\bvomiting blood\b",
    r"\bblue lips\b",
    r"\bturning blue\b",
    r"\bnewborn.{0,20}(not breathing|blue|unresponsive)\b",
]

_COMPILED = [re.compile(p, re.IGNORECASE) for p in EMERGENCY_PATTERNS]


@dataclass
class EmergencyCheck:
    is_emergency: bool
    matched_terms: list[str]


def check_emergency(text: str) -> EmergencyCheck:
    matched = []
    for pattern in _COMPILED:
        m = pattern.search(text)
        if m:
            matched.append(m.group(0))
    return EmergencyCheck(is_emergency=len(matched) > 0, matched_terms=matched)
