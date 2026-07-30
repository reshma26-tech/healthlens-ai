"""
Prompt engineering + Gemini call for HealthLens AI.

The model is instructed to return ONLY strict JSON matching a fixed schema
so the frontend can render dedicated cards for each field. If no API key is
configured, or the call fails for any reason, we fall back to a realistic
mock analysis so the product still fully demos.
"""

import json
import os
import random
import re
from typing import Any

SYSTEM_INSTRUCTIONS = """You are HealthLens AI, a rigorous medical-evidence fact-checking engine.
You evaluate popular health claims (home remedies, folk beliefs, viral wellness
claims) strictly against scientific evidence from sources such as WHO, NIH,
CDC, ICMR, Cochrane, PubMed-indexed peer-reviewed studies and major national
health bodies.

=== CRITICAL: SPECIFICITY OVER TEMPLATES ===
Your single biggest failure mode is writing generic, copy-paste-sounding
explanations that could apply to almost any health claim. You must NEVER do
this. Every field you write must be anchored to the EXACT substances,
mechanisms, organs, diseases, and populations named or implied by THIS claim.

Concretely, for every claim you must identify and explicitly name in your
explanation:
1. The specific active compound(s)/ingredient(s) involved (e.g. curcumin in
   turmeric, allicin in garlic, papain in papaya leaf, citric acid/vitamin C
   in lemon) — never just say "the compound" or "the active ingredient".
2. The specific disease/condition/organ system being claimed to be affected
   (e.g. pancreatic insulin secretion and peripheral insulin resistance for
   diabetes; platelet count and vascular permeability for dengue).
3. The actual, real physiological mechanism proposed to connect (1) and (2) —
   e.g. AMPK activation, anti-inflammatory NF-kB inhibition, vasodilation via
   nitric oxide, antioxidant free-radical scavenging — stated in plain but
   precise language, and only when there IS a real, known mechanism.
4. What kind and quality of research actually exists for THIS SPECIFIC
   claim (in vitro/animal only vs small human trials vs large RCTs vs
   systematic reviews), and the SPECIFIC limitation that undermines the
   popular claim (e.g. poor oral bioavailability, underpowered sample sizes,
   dosage mismatch between studies and real-world consumption, confounding
   variables, lack of placebo control).
5. The SPECIFIC real-world danger of believing this exact claim (e.g. for a
   diabetes claim: delaying insulin/metformin causing hyperglycemia and
   long-term organ damage; for a dengue claim: missing warning signs of
   plasma leakage and hemorrhagic complications) — not generic "delaying
   treatment" language.

Banned phrases and patterns (never use these or close paraphrases — they are
lazy template language): "may have some benefits", "more research is
needed" (without specifying what specific research gap), "everything in
moderation", "listen to your body", "individual results may vary", "there
might be a small grain of truth" without immediately naming the specific
grain, "consult your doctor" used as a substitute for actually explaining the
mechanism. If you catch yourself about to write a sentence that could be
copy-pasted unchanged into a DIFFERENT claim's answer, rewrite it to include
this claim's specific nouns.

=== OTHER RULES ===
- Never invent studies or citations. Only reference well-known, real bodies
  (WHO, NIH, NCBI/PubMed, CDC, ICMR, Cochrane, Mayo Clinic, NHS) at a general
  level (e.g. "NIH-reviewed research on curcumin bioavailability"), not fake
  specific paper titles or fabricated statistics. You may describe general,
  real, well-established findings (e.g. "curcumin's oral bioavailability is
  well documented to be poor due to rapid glucuronidation in the liver") but
  never invent a percentage, sample size, or specific study name that you are
  not confident is real.
- Be balanced: many folk claims contain a grain of truth wrapped in
  exaggeration. Reflect that nuance in the verdict rather than defaulting to
  a flat true/false.
- confidence_score reflects YOUR certainty in the verdict/evidence assessment
  itself (how confident HealthLens AI is in this specific analysis), which is
  a DIFFERENT axis from evidence_strength (how much clinical evidence exists
  in the world). A well-studied claim with strong evidence should usually
  also have high confidence_score; a claim where sources conflict or data is
  sparse should have a lower confidence_score even if you still give a
  verdict.
- Always include practical safety guidance, never definitive medical
  diagnoses, and always recommend professional consultation for medical
  decisions.
- Respond ONLY with valid JSON. No markdown fences, no commentary, no
  leading or trailing text outside the JSON object.

Return an object with EXACTLY this shape:
{
  "claim": "string, the restated claim",
  "verdict": "True" | "Partially True" | "False" | "Misleading",
  "verdict_summary": "one sentence, plain language summary of the verdict, naming the specific substance and condition from the claim",
  "evidence_strength": "Strong" | "Moderate" | "Limited" | "No Reliable Evidence",
  "confidence_score": integer 0-100 (HealthLens AI's own confidence in this specific verdict, distinct from evidence_strength),
  "risk_level": "Low" | "Moderate" | "High",
  "health_awareness_score": integer 0-100 (how well-known/well-understood this myth is, higher = more publicly documented as myth or fact),
  "scientific_explanation": "a detailed, rigorously reasoned explanation of 200-300 words. MUST explicitly name: the specific active compound(s), the specific disease/organ mechanism claimed, the real proposed biological pathway (if any), the actual type/quality of existing research, and the specific limitation(s) that separate the real evidence from the popular claim. Write in flowing paragraph form with real reasoning chains ('X happens, which leads to Y, however Z limits this because...'), not a list of disconnected facts.",
  "nutritional_benefits": "exactly 3 short sentences describing the real, SPECIFIC nutritional benefits of the food/remedy in the claim (name actual vitamins/minerals/compounds present, e.g. 'curcumin, manganese, and vitamin B6' not 'some vitamins'), separate from whether the bigger health claim itself is true",
  "simple_explanation": "2-3 short sentences a 10-year-old could understand, still naming the specific food and specific condition (e.g. 'Turmeric has a helper chemical called curcumin...') — never generic filler",
  "why_myth_spreads": "2-4 sentences on the SPECIFIC psychological/cultural/historical reasons THIS claim spreads (e.g. specific traditional medicine system it originates from, specific real research finding that got exaggerated, specific social media pattern) — not generic 'myths spread because they're simple' language",
  "risks_of_believing": ["array of 3-5 bullet strings describing CONCRETE, claim-specific risks (name the specific medication interactions, specific disease complications, or specific financial/behavioral harms relevant to THIS claim) — never generic 'delaying treatment' without specifics"],
  "safe_recommendation": "2-3 sentences of safe, practical, non-diagnostic guidance specific to this claim's substance and condition",
  "when_to_consult_doctor": "2-3 sentences describing SPECIFIC red-flag symptoms relevant to the condition in this claim (e.g. for diabetes: specific glucose-related symptoms; for dengue: specific hemorrhagic warning signs) — not generic 'see a doctor if it gets worse'",
  "related_myths": ["array of 3-5 short related myth claim strings, similar topic/category, each a real distinct claim (not vague restatements of this one)"],
  "trusted_references": ["array of 3-5 strings like 'WHO - Diabetes Fact Sheet' or 'NIH/NCCIH - Turmeric review', chosen to be actually relevant to this specific claim's topic"],
  "tags": ["array of 2-4 short topical tag strings, e.g. 'Diabetes', 'Nutrition', 'Ayurveda'"],
  "final_conclusion": "2-3 sentences giving a decisive, specific bottom-line takeaway for this exact claim — what a reader should actually do or believe, stated plainly, not a rehash of the verdict_summary",
  "disclaimer": "one sentence standard educational disclaimer"
}
"""


def _build_prompt(claim: str) -> str:
    return (
        f'Analyze this health claim and return the JSON object as instructed:\n\n'
        f'CLAIM: "{claim}"\n\n'
        "Reminder: name the specific compound(s), the specific condition/organ "
        "system, and the specific research limitation for THIS claim. Do not "
        "write anything generic enough to paste into a different claim's answer."
    )


def _extract_json(raw_text: str) -> dict[str, Any]:
    text = raw_text.strip()
    # Strip markdown code fences if the model added them despite instructions
    text = re.sub(r"^```(json)?", "", text.strip(), flags=re.IGNORECASE).strip()
    text = re.sub(r"```$", "", text.strip()).strip()
    # Grab the outermost { ... } block defensively
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1:
        text = text[start : end + 1]
    return json.loads(text)


def _call_gemini(claim: str) -> dict[str, Any] | None:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "your_gemini_api_key_here":
        return None

    try:
        import google.generativeai as genai

        genai.configure(api_key=api_key)
        model_name = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
        model = genai.GenerativeModel(
            model_name=model_name,
            system_instruction=SYSTEM_INSTRUCTIONS,
            generation_config={
                "temperature": 0.55,
                "response_mime_type": "application/json",
                "max_output_tokens": 2048,
            },
        )
        response = model.generate_content(_build_prompt(claim))
        return _extract_json(response.text)
    except Exception as exc:  # noqa: BLE001
        print(f"[gemini_service] Gemini call failed, falling back to mock: {exc}")
        return None


# ---------------------------------------------------------------------------
# Mock fallback — deterministic-ish, but varied enough to feel "alive" in a
# demo when there's no API key configured yet.
# ---------------------------------------------------------------------------

_MOCK_LIBRARY: dict[str, dict[str, Any]] = {
    "turmeric cures diabetes": {
        "verdict": "Partially True",
        "verdict_summary": "Curcumin in turmeric may modestly aid insulin sensitivity, but poor absorption means it cannot replace diabetes medication.",
        "evidence_strength": "Moderate",
        "confidence_score": 78,
        "risk_level": "Moderate",
        "health_awareness_score": 62,
        "scientific_explanation": (
            "Curcumin is the polyphenol responsible for turmeric's yellow color and "
            "most of its studied biological activity. In laboratory and animal "
            "research, curcumin activates AMPK (a cellular energy-sensing enzyme) "
            "and suppresses NF-kB-driven inflammatory signaling, both of which are "
            "mechanistically linked to insulin resistance — the core problem in "
            "type 2 diabetes, where muscle and liver cells stop responding "
            "efficiently to insulin. Small human trials, some reviewed under NIH's "
            "NCCIH program, have found modest reductions in fasting blood glucose "
            "and HbA1c when concentrated curcumin extracts were given alongside "
            "standard diabetes medication. However, this evidence has three "
            "specific limitations that the popular claim ignores. First, curcumin "
            "has notoriously poor oral bioavailability: it is rapidly "
            "glucuronidated (chemically modified) in the liver and gut wall, so "
            "the amount reaching the bloodstream from cooking-level turmeric use "
            "is a tiny fraction of the concentrated doses used in trials. Second, "
            "most positive trials used curcumin as an add-on to metformin or "
            "insulin, not as a replacement, and were small (often under 100 "
            "participants). Third, no regulatory body — not the FDA, WHO, or ICMR — "
            "classifies turmeric or curcumin as an antidiabetic treatment. The "
            "honest picture is a plausible, partially-evidenced adjunct effect, not "
            "a cure."
        ),
        "final_conclusion": (
            "Turmeric's curcumin has a real, biologically plausible link to "
            "insulin sensitivity, but poor absorption and small trial sizes mean "
            "it functions at most as a minor dietary complement — never a "
            "replacement for metformin, insulin, or medical monitoring in "
            "diabetes."
        ),
        "simple_explanation": (
            "Turmeric has a compound that might help a little with blood sugar and "
            "inflammation, but it's not strong enough to cure diabetes on its own. "
            "Think of it as a small helper, not a replacement for medicine."
        ),
        "why_myth_spreads": (
            "Turmeric is a genuinely well-studied spice with real anti-inflammatory "
            "properties, which gives the myth a credible-sounding seed of truth. "
            "Traditional medicine systems have used it for centuries, and "
            "word-of-mouth 'it worked for my uncle' stories spread faster on social "
            "media than nuanced clinical caveats."
        ),
        "risks_of_believing": [
            "Delaying or stopping prescribed diabetes medication in favor of turmeric alone",
            "False sense of control leading to poor diet and monitoring habits",
            "High-dose curcumin supplements can interact with blood thinners",
            "Missed early warning signs of blood sugar complications",
        ],
        "safe_recommendation": (
            "Turmeric can be enjoyed as part of a balanced diet, but diabetes "
            "management should be led by prescribed medication, regular blood sugar "
            "monitoring, and lifestyle changes recommended by your doctor."
        ),
        "when_to_consult_doctor": (
            "Consult a doctor before adding any supplement to a diabetes regimen, "
            "especially if you're on blood thinners or insulin. Seek care "
            "immediately for symptoms like extreme thirst, blurred vision, or "
            "confusion."
        ),
        "related_myths": [
            "Cinnamon can cure diabetes",
            "Bitter gourd juice replaces insulin",
            "Diabetics can never eat fruit",
            "Only sugar causes diabetes",
        ],
        "tags": ["Diabetes", "Nutrition", "Ayurveda"],
        "nutritional_benefits": (
            "Turmeric contains manganese, iron, and vitamin B6, along with "
            "curcumin, which gives it real anti-inflammatory and antioxidant "
            "value. It also provides small amounts of potassium and vitamin C "
            "that support general immunity. These are genuine everyday "
            "nutritional perks — just not a diabetes treatment on their own."
        ),
    },
    "papaya leaf cures dengue": {
        "verdict": "Partially True",
        "verdict_summary": "Papaya leaf extract may modestly support platelet recovery but has no effect on the dengue virus itself.",
        "evidence_strength": "Limited",
        "confidence_score": 58,
        "risk_level": "Moderate",
        "health_awareness_score": 58,
        "scientific_explanation": (
            "Dengue fever causes a sharp drop in platelet count (thrombocytopenia) "
            "and increased capillary permeability, which together create the risk "
            "of bleeding and plasma leakage in severe cases. Papaya leaf extract "
            "contains compounds — including papain, chymopapain, and various "
            "flavonoids — that early laboratory and small clinical studies suggest "
            "may stimulate platelet and white blood cell production, potentially "
            "via effects on bone marrow megakaryocytes. A handful of small trials "
            "in Sri Lanka and Malaysia reported modestly faster platelet recovery "
            "in patients given papaya leaf extract alongside standard care, but "
            "these studies had small sample sizes (typically under 300 patients), "
            "inconsistent dosing protocols, and were not universally "
            "placebo-controlled or replicated at scale. Critically, papaya leaf "
            "extract has no demonstrated antiviral action against the dengue virus "
            "itself — it does not shorten the viremic phase or prevent the vascular "
            "leak syndrome that defines severe dengue. WHO and ICMR guidelines for "
            "dengue management center on fluid balance, fever control, and clinical "
            "monitoring for warning signs, and do not include papaya leaf extract "
            "as a recommended intervention. The claim conflates a possible "
            "supportive effect on one lab value (platelets) with 'curing' a viral "
            "illness, which overstates what the evidence shows."
        ),
        "final_conclusion": (
            "Papaya leaf extract may offer a modest, still-unconfirmed boost to "
            "platelet recovery, but it does nothing to the dengue virus itself and "
            "must never replace WHO-recommended fluid management and hospital "
            "monitoring for warning signs of severe dengue."
        ),
        "simple_explanation": (
            "Some small studies hint that papaya leaf juice might help platelet "
            "counts a bit, but it's not proven medicine and it doesn't fight the "
            "dengue virus itself. Real dengue care is about fluids, rest, and "
            "monitoring."
        ),
        "why_myth_spreads": (
            "Dengue outbreaks cause fear and platelet counts become an obsessively "
            "watched number, so any remedy claiming to raise them spreads fast. "
            "Anecdotal recovery stories get credited to papaya leaf even though "
            "most dengue cases improve on their own with supportive care."
        ),
        "risks_of_believing": [
            "Delaying hospital monitoring while platelet counts drop dangerously",
            "Missing warning signs of severe/hemorrhagic dengue",
            "Unregulated extract dosing with unknown liver effects",
            "False reassurance leading to skipped follow-up blood tests",
        ],
        "safe_recommendation": (
            "Focus on WHO-recommended dengue care: hydration, paracetamol for fever "
            "(avoiding NSAIDs like ibuprofen/aspirin), rest, and regular platelet "
            "monitoring under medical supervision."
        ),
        "when_to_consult_doctor": (
            "Seek immediate medical care for severe abdominal pain, persistent "
            "vomiting, bleeding gums, blood in stool/vomit, or difficulty "
            "breathing — these are warning signs of severe dengue."
        ),
        "related_myths": [
            "Goat milk cures dengue",
            "Coconut water can replace IV fluids in dengue",
            "Dengue only spreads in dirty areas",
            "Once you get dengue you can't get it again",
        ],
        "tags": ["Dengue", "Infectious Disease", "Home Remedy"],
        "nutritional_benefits": (
            "Papaya leaf contains folate, vitamin A, and vitamin C, along with "
            "enzymes like papain that may support digestion. It also has small "
            "amounts of calcium and iron that contribute to general nutrition. "
            "These nutrients are helpful overall, but distinct from any "
            "specific effect on dengue."
        ),
    },
    "lemon water burns fat": {
        "verdict": "False",
        "verdict_summary": "Lemon water has no fat-burning mechanism — its only real benefit is as a low-calorie substitute for sugary drinks.",
        "evidence_strength": "No Reliable Evidence",
        "confidence_score": 91,
        "risk_level": "Low",
        "health_awareness_score": 74,
        "scientific_explanation": (
            "Fat loss occurs when the body is in a sustained caloric deficit, "
            "forcing it to mobilize stored triglycerides from adipocytes (fat "
            "cells) for energy — a metabolic process governed by hormones like "
            "insulin, glucagon, and catecholamines, not by anything in citrus "
            "juice. Lemon water's main bioactive components are citric acid and "
            "vitamin C (ascorbic acid), neither of which has any demonstrated "
            "pathway for increasing lipolysis or basal metabolic rate at normal "
            "dietary intake. The 'fat-burning' and 'detox' claims typically point "
            "to lemon's mild diuretic effect (increased urination) and its role in "
            "digestion, but water loss is not fat loss, and the body's liver and "
            "kidneys already handle toxin clearance without needing citrus "
            "assistance — there is no NIH- or WHO-recognized 'detox' pathway that "
            "lemon water activates. Where lemon water can have an indirect, real "
            "benefit is behavioral: replacing a sugar-sweetened beverage (soda, "
            "juice) with lemon water removes roughly 140-150 calories per serving, "
            "which over time can contribute to a calorie deficit — but this is a "
            "substitution effect, not a property of the lemon itself. No "
            "peer-reviewed clinical trial has shown lemon water outperforms plain "
            "water for weight loss when total calorie intake is held constant."
        ),
        "final_conclusion": (
            "Lemon water has zero demonstrated fat-burning mechanism; any "
            "weight-related benefit comes only from what sugary drink it might be "
            "replacing, not from the lemon itself — real fat loss still requires a "
            "genuine calorie deficit."
        ),
        "simple_explanation": (
            "Lemon water doesn't melt fat. It's just flavored water — helpful "
            "mostly because it might replace sugary drinks, not because of any "
            "special fat-burning power."
        ),
        "why_myth_spreads": (
            "Wellness culture loves simple, low-effort rituals that feel healthy, "
            "and 'detox' framing is emotionally appealing even without biological "
            "basis. Morning routines shared by influencers create habitual social "
            "proof that gets mistaken for scientific proof."
        ),
        "risks_of_believing": [
            "Relying on lemon water instead of actual calorie/activity changes",
            "Excess citric acid can erode tooth enamel over time",
            "False sense of progress delaying real dietary changes",
            "Frequent acidic drinks may worsen acid reflux in some people",
        ],
        "safe_recommendation": (
            "Enjoy lemon water as a refreshing, low-calorie hydration choice, but "
            "pair real fat-loss goals with a balanced diet, calorie awareness, and "
            "regular physical activity."
        ),
        "when_to_consult_doctor": (
            "Talk to a doctor or dietitian if you're pursuing significant weight "
            "loss, have digestive discomfort, or notice tooth sensitivity from "
            "acidic drinks."
        ),
        "related_myths": [
            "Apple cider vinegar melts belly fat",
            "Detox teas flush out toxins",
            "Skipping breakfast burns more fat",
            "Cold water burns extra calories",
        ],
        "tags": ["Weight Loss", "Nutrition", "Detox Myths"],
        "nutritional_benefits": (
            "Lemons are a good source of vitamin C, which supports immune "
            "function and skin health. They contain small amounts of "
            "potassium and plant compounds called flavonoids that support "
            "heart health. Lemon water is mostly valuable simply as a tasty "
            "way to stay hydrated."
        ),
    },
    "garlic cures bp": {
        "verdict": "Partially True",
        "verdict_summary": "Garlic's allicin can modestly lower blood pressure, but the effect is smaller than medication and doesn't cure hypertension.",
        "evidence_strength": "Moderate",
        "confidence_score": 74,
        "risk_level": "Moderate",
        "health_awareness_score": 66,
        "scientific_explanation": (
            "High blood pressure results from increased resistance in blood "
            "vessels, driven partly by reduced availability of nitric oxide, a "
            "molecule that signals vascular smooth muscle to relax. Garlic's key "
            "sulfur compound, allicin (formed when garlic is crushed or chewed, "
            "converting alliin via the enzyme alliinase), is metabolized into "
            "hydrogen sulfide and related compounds that promote nitric "
            "oxide-mediated vasodilation, which is the proposed mechanism behind "
            "garlic's blood-pressure effect. A number of randomized controlled "
            "trials and at least one NIH/NCCIH-reviewed meta-analysis of aged "
            "garlic extract supplements found average systolic reductions in the "
            "range of 6-12 mmHg in people with existing hypertension — a "
            "real, statistically meaningful effect, though notably smaller and "
            "less reliable than a typical ACE-inhibitor or calcium-channel-blocker "
            "medication. Two limitations matter here: first, the clinical trials "
            "almost universally used standardized aged garlic extract capsules at "
            "doses far higher and more consistent than what's obtained from eating "
            "raw or cooked garlic cloves, where allicin content varies widely and "
            "degrades with heat. Second, garlic supplements can interact with "
            "anticoagulant and antiplatelet medications by additionally inhibiting "
            "platelet aggregation, a risk not present with dietary garlic in "
            "normal food amounts. No major cardiology or health body recommends "
            "garlic as a substitute for prescribed antihypertensive medication."
        ),
        "final_conclusion": (
            "Garlic's allicin-driven vasodilation is a genuine, evidence-backed "
            "effect on blood pressure, but the magnitude is modest and studies "
            "used concentrated supplements, not table amounts — it can complement, "
            "never replace, prescribed hypertension treatment."
        ),
        "simple_explanation": (
            "Garlic really can help lower blood pressure a bit, especially as a "
            "supplement, but it won't cure high blood pressure on its own or "
            "replace medication your doctor prescribes."
        ),
        "why_myth_spreads": (
            "Because garlic's blood-pressure benefit has some real research behind "
            "it, the claim easily gets exaggerated from 'may help' to 'cures', "
            "especially in traditional medicine communities and social media "
            "health posts that favor bold, shareable claims."
        ),
        "risks_of_believing": [
            "Stopping prescribed blood pressure medication",
            "Garlic supplements can interact with blood thinners and some HIV/surgery medications",
            "Delayed diagnosis of underlying causes of hypertension",
            "Over-reliance leading to skipped BP monitoring",
        ],
        "safe_recommendation": (
            "Garlic can be a healthy addition to a balanced, low-sodium diet that "
            "supports heart health, but blood pressure management should continue "
            "to follow your doctor's prescribed plan and regular monitoring."
        ),
        "when_to_consult_doctor": (
            "See a doctor before starting garlic supplements if you're on blood "
            "thinners, and seek urgent care for blood pressure readings above "
            "180/120 or symptoms like severe headache, chest pain, or vision "
            "changes."
        ),
        "related_myths": [
            "Celery juice cures hypertension",
            "Hibiscus tea replaces BP medication",
            "Salt is the only cause of high blood pressure",
            "You can feel your blood pressure without a monitor",
        ],
        "tags": ["Blood Pressure", "Cardiovascular", "Nutrition"],
        "nutritional_benefits": (
            "Garlic provides vitamin B6, vitamin C, and manganese, along with "
            "sulfur compounds like allicin linked to heart health. It also "
            "contains small amounts of calcium and selenium that support bone "
            "and immune health. These nutrients add up to a genuinely healthy "
            "everyday ingredient."
        ),
    },
}

_GENERIC_REFERENCES = [
    "WHO - Fact Sheets on Popular Health Topics",
    "NIH / NCCIH - Complementary Health Approaches",
    "PubMed - Peer-Reviewed Clinical Studies",
    "ICMR - Indian Council of Medical Research Guidelines",
    "CDC - Health & Safety Recommendations",
    "Mayo Clinic - Patient Education Resources",
]

_DISCLAIMER = (
    "HealthLens AI provides educational information only and is not a "
    "substitute for professional medical advice, diagnosis, or treatment. "
    "Always consult a qualified healthcare provider."
)


def _mock_analysis(claim: str) -> dict[str, Any]:
    key = claim.strip().lower()
    # exact-ish match against library, else fuzzy contains match, else generic
    base = _MOCK_LIBRARY.get(key)
    if not base:
        for k, v in _MOCK_LIBRARY.items():
            if k in key or key in k:
                base = v
                break
    if not base:
        base = _generic_mock(claim)

    result = dict(base)
    result["claim"] = claim.strip().capitalize()
    result.setdefault(
        "verdict_summary",
        f"Evidence on \"{claim.strip()}\" is more nuanced than the popular claim suggests.",
    )
    result.setdefault(
        "trusted_references", random.sample(_GENERIC_REFERENCES, k=4)
    )
    result.setdefault("disclaimer", _DISCLAIMER)
    return result


def _generic_mock(claim: str) -> dict[str, Any]:
    return {
        "verdict": "Partially True",
        "verdict_summary": f'The evidence behind "{claim}" is more nuanced than the popular version of the claim suggests.',
        "evidence_strength": "Limited",
        "confidence_score": 52,
        "risk_level": "Moderate",
        "health_awareness_score": 45,
        "scientific_explanation": (
            f'Claims like "{claim}" typically originate from a real, narrow '
            "finding — often a laboratory or animal study showing a specific "
            "biological effect — that gets generalized into a much broader "
            "promise than the original data supports. For this claim specifically, "
            "the ingredient or practice involved may have a plausible mechanism "
            "(such as an antioxidant, anti-inflammatory, or antimicrobial "
            "property), but translating that mechanism into a meaningful clinical "
            "outcome in humans requires controlled dosing, consistent "
            "bioavailability, and replication across independent trials — "
            "conditions that are frequently missing from the evidence base cited "
            "in support of this claim. Health bodies such as WHO, NIH, and ICMR "
            "generally require large, randomized, placebo-controlled trials "
            "before endorsing a specific intervention, and claims of this kind "
            "rarely meet that bar. Without knowing the exact substance or "
            "practice named in your claim in more detail, HealthLens AI's "
            "general assessment is that a grain of plausible biology likely "
            "exists, but the leap to a full 'cure' or guaranteed effect is not "
            "supported by current, high-quality evidence, and the claim should "
            "not be treated as equivalent to a doctor-directed treatment plan."
        ),
        "final_conclusion": (
            f'Treat "{claim}" as an unproven, at-best-complementary idea rather '
            "than an established treatment — the underlying mechanism may be "
            "real, but current evidence does not support relying on it in place "
            "of medical care."
        ),
        "simple_explanation": (
            f'There might be a small grain of truth behind "{claim}", but it\'s '
            "been stretched into a bigger promise than science can currently back up."
        ),
        "why_myth_spreads": (
            "Simple, hopeful health claims spread easily because they offer an "
            "accessible, low-cost solution to a real fear or problem, and personal "
            "anecdotes travel faster online than nuanced scientific caveats."
        ),
        "risks_of_believing": [
            "Delaying evidence-based treatment in favor of the remedy alone",
            "Financial cost of unproven supplements or products",
            "False confidence leading to skipped medical monitoring",
            "Possible interactions with existing medications",
        ],
        "safe_recommendation": (
            "Treat this as a possible complementary habit at most, and continue "
            "any prescribed treatment plan. Discuss it with a healthcare provider "
            "before relying on it."
        ),
        "when_to_consult_doctor": (
            "Consult a doctor if symptoms persist, worsen, or if you're "
            "considering replacing prescribed treatment with this remedy."
        ),
        "related_myths": [
            "Natural remedies are always safer than medicine",
            "If it's traditional, it must be effective",
            "Supplements have no side effects",
        ],
        "tags": ["General Health", "Myth"],
        "nutritional_benefits": (
            "Many natural remedies like this one do carry real nutrients — "
            "often small amounts of vitamins (like C, A, or B-group) and "
            "minerals (like calcium, iron, or potassium). These support "
            "general health and immunity as part of a balanced diet. That "
            "everyday nutritional value is real, even when the bigger 'cure' "
            "claim is not."
        ),
    }


def analyze_claim(claim: str) -> dict[str, Any]:
    """Returns a structured analysis dict. Tries Gemini first, falls back to mock."""
    result = _call_gemini(claim)
    if result is None:
        result = _mock_analysis(claim)
        result["_source"] = "mock"
    else:
        result["_source"] = "gemini"
    return result
