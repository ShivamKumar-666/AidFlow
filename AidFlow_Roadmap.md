# AidFlow — Full Project Roadmap
### Solo Portfolio Project | Multi-Domain Essential Goods Redistribution (Food + Medicine)

**Architecture:** Extended and independently owned multi-domain platform.  
**Goal:** Build a platform handling both food and medicine redistribution, with category-specific viability models, a hybrid Medicine Verification Agent, dual RAG schema, and a React frontend.

---

## 0. What AidFlow Carries Forward

| Layer | What's Carried Over | Status |
|---|---|---|
| Backend | Django + DRF, all URL routing | ✅ Keep as-is |
| Food ML | XGBoost freshness model + SHAP + FeatureBuilder | ✅ Keep, move to `ml_service/food/` |
| GenAI | Vision intake + chat intake + SHAP explainer (Groq) | ✅ Keep as-is |
| RAG (Food) | Qdrant + `all-MiniLM-L6-v2` + NGO food profile embeddings | ✅ Keep, extend schema |
| LangGraph | Intake + Verification + Matching + Logistics agents | ✅ Keep, add Medicine Verification node |
| Database | PostgreSQL + Redis + AgentRun audit trail | ✅ Keep as-is |
| DevOps | Docker Compose + GitHub Actions CI | ✅ Keep, update for new services |
| Tests | 91 passing pytest tests | ✅ Keep, extend for new layers |

**What you are NOT rebuilding:** Django boilerplate, Qdrant client, LangGraph state machine wiring, XGBoost food pipeline, Groq integration. Every hour saved here goes into medicine-specific engineering.

---

## What AidFlow Adds (Your Original Contribution)

```
┌─────────────────────────────────────────────────────────┐
│  AGENTIC LAYER (Extended LangGraph)                      │
│  Intake → Med.Verification → Matching → Logistics        │
│  [NEW: Medicine Verification Agent — hybrid rules + LLM] │
├─────────────────────────────────────────────────────────┤
│  GENAI LAYER (Inherited + Extended)                      │
│  Vision intake · Chat intake · SHAP explainer            │
│  [NEW: Medicine box OCR — extract drug name + expiry]    │
├─────────────────────────────────────────────────────────┤
│  ML LAYER (Dual Models)                                  │
│  Food: XGBoost freshness (inherited)                     │
│  [NEW] Medicine: XGBoost viability — expiry + cold chain │
├─────────────────────────────────────────────────────────┤
│  RAG LAYER (Extended Dual Schema)                        │
│  Food NGO profiles (inherited)                           │
│  [NEW] Medicine NGO profiles — licensing + cold storage  │
└─────────────────────────────────────────────────────────┘
         Django REST API + PostgreSQL + Redis
         [NEW] React + Tailwind Frontend
```

---

## Target Project Structure

```
AidFlow/
├── manage.py
├── requirements.txt
├── pyproject.toml
├── Dockerfile
├── docker-compose.yml
├── .env.example
│
├── config/
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
│
├── donations/                    # Inherited — extended for multi-domain
│   ├── models.py                 # Donation model: add `goods_type` field (food/medicine)
│   ├── views.py
│   └── serializers.py
│
├── users/
│   ├── models.py                 # NGO profile: add medicine capability fields
│   ├── views.py
│   └── serializers.py
│
├── ml_service/
│   ├── food/                     # Inherited food freshness model
│   │   ├── feature_builder.py
│   │   ├── trainer.py
│   │   ├── predictor.py
│   │   ├── explainer.py
│   │   ├── evaluate.py
│   │   └── models/
│   │       └── freshness_xgb_v1.json
│   └── medicine/                 # NEW — medicine viability model
│       ├── dataset_builder.py    # Synthetic dataset generation
│       ├── feature_builder.py
│       ├── trainer.py
│       ├── predictor.py
│       ├── explainer.py
│       ├── evaluate.py
│       └── models/
│           └── viability_xgb_v1.json
│
├── genai_service/                # Inherited + extended
│   ├── config.py
│   ├── vision_intake.py          # Extended: medicine box photo → drug name + expiry
│   ├── chat_intake.py
│   └── explainer_llm.py
│
├── rag_service/                  # Extended dual schema
│   ├── food/
│   │   ├── ngo_embeddings.py     # Inherited
│   │   └── matcher.py            # Inherited
│   └── medicine/                 # NEW
│       ├── ngo_embeddings.py     # Medicine NGO profile embeddings
│       └── matcher.py            # Medicine-specific weighted re-ranking
│
├── agents/
│   ├── state.py                  # Extended DonationState — goods_type + medicine fields
│   ├── intake_agent.py           # Extended — routes to food or medicine pipeline
│   ├── medicine_verification_agent.py  # NEW — hybrid rules + LLM
│   ├── verification_agent.py     # Inherited food verification
│   ├── matching_agent.py         # Extended — routes to food or medicine RAG
│   ├── logistics_agent.py        # Inherited — works for both domains
│   └── orchestrator.py           # Extended — conditional routing by goods_type
│
├── frontend/                     # NEW — React + Tailwind
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DonorForm.jsx
│   │   │   ├── MedicineDonorForm.jsx
│   │   │   ├── NGODashboard.jsx
│   │   │   ├── AgentDashboard.jsx
│   │   │   └── MapView.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Donate.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── api/
│   │   │   └── client.js         # Axios client pointing to Django REST API
│   │   └── App.jsx
│   └── package.json
│
└── tests/
    ├── conftest.py
    ├── test_models.py
    ├── test_ml_food.py            # Inherited
    ├── test_ml_medicine.py        # NEW
    ├── test_genai_service.py      # Extended for medicine box OCR
    ├── test_rag_food.py           # Inherited
    ├── test_rag_medicine.py       # NEW
    └── test_agents.py             # Extended for medicine verification agent
```

---

## Tech Stack

| Component | Tool | Notes |
|---|---|---|
| Backend | Django + DRF | Inherited |
| Frontend | React + Tailwind CSS | New — replaces Django templates |
| Food ML | XGBoost + SHAP | Inherited, moved to `ml_service/food/` |
| Medicine ML | XGBoost + SHAP | New — synthetic dataset |
| GenAI | Groq Llama 3.3 70B + vision | Inherited + extended for medicine OCR |
| RAG | Qdrant + `all-MiniLM-L6-v2` | Extended dual schema |
| Orchestration | LangGraph | Extended with Medicine Verification node |
| Database | PostgreSQL | Inherited |
| Task Queue | Redis + Celery | Inherited |
| DevOps | Docker Compose + GitHub Actions | Inherited + updated |
| Deployment | Render free tier + Qdrant Cloud free | Free throughout |

---

## Phase 1 — Repository Setup + Architecture Migration (Week 1)

**Goal: AidFlow repo exists, runs locally, and the AidFlow codebase is restructured for multi-domain.**

### 1a. GitHub Setup
```bash
# Clone your AidFlow working branch locally
git clone https://github.com/ShivamKumar-666/AidFlow
cd AidFlow

# Detach from AidFlow remote
git remote remove origin

# Create AidFlow repo on github.com (no README init)

# Point to new remote
git remote add origin https://github.com/ShivamKumar-666/AidFlow

# Clean orphan commit — honest attribution in message
git checkout --orphan fresh-start
git add .
git commit -m "init: AidFlow — multi-domain essential goods redistribution

Forked architecture from AidFlow (group project).
Extends food redistribution with medicine viability modeling,
hybrid Medicine Verification Agent, and dual RAG schema.
Original AidFlow: https://github.com/[group-repo-link]"

git push -u origin fresh-start:main
```

### 1b. Restructure ML Service
- Move `ml_service/` contents into `ml_service/food/`
- Create empty `ml_service/medicine/` with `__init__.py`
- Update all imports across `agents/`, `donations/views.py` to point to `ml_service.food`
- Verify 91 existing tests still pass after import path changes

### 1c. Extend the Donor Profile with donor_type

Medicine donations in AidFlow are scoped to bulk donors only — pharmacies, clinics, hospitals, and organisations. Individuals can donate food, not medicine. The `donor_type` field gates access to the medicine donation flow at the dashboard level — no separate role, no second account.

```python
# users/models.py — extend Donor + NGO profiles
class CustomUser(AbstractUser):
    ROLE_CHOICES = [
        ('donor', 'Donor'),
        ('ngo', 'NGO / Relief Organisation'),
    ]
    DONOR_TYPE_CHOICES = [
        ('individual', 'Individual'),       # food donations only
        ('pharmacy', 'Pharmacy'),           # food + medicine
        ('clinic_hospital', 'Clinic / Hospital'),  # food + medicine
        ('organization', 'Organisation / NGO'),    # food + medicine
    ]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)

    # Donor-specific
    donor_type = models.CharField(
        max_length=20,
        choices=DONOR_TYPE_CHOICES,
        default='individual',
        null=True, blank=True   # null for NGO accounts
    )
    organisation_name = models.CharField(max_length=200, blank=True)
    contact_person = models.CharField(max_length=100, blank=True)

    # NGO-specific
    medicine_licensed = models.BooleanField(default=False)
    cold_storage_capacity_units = models.IntegerField(default=0)
    handles_controlled_substances = models.BooleanField(default=False)
    medicine_categories_served = models.TextField(blank=True)
    medicine_capability_document = models.TextField(blank=True)

    @property
    def can_donate_medicine(self):
        """Individuals never see the medicine donation flow."""
        return self.donor_type in ('pharmacy', 'clinic_hospital', 'organization')
```

**Dashboard routing logic (React frontend, Week 6):**
```javascript
// Only show medicine donation tab if donor_type permits it
const showMedicineTab = user.can_donate_medicine;
```

This means the medicine form is never visible to individual donors — not as a restriction but as a UX decision matching real-world behaviour. Nobody expects an individual to donate bulk pharmaceuticals.

### 1d. Extend the Donation Model

```python
# donations/models.py — add goods_type + bulk medicine fields
class Donation(models.Model):
    GOODS_TYPES = [
        ('food', 'Food'),
        ('medicine', 'Medicine'),
    ]
    goods_type = models.CharField(max_length=20, choices=GOODS_TYPES, default='food')

    # Medicine-specific fields (null for food donations)
    drug_name = models.CharField(max_length=200, null=True, blank=True)
    batch_number = models.CharField(max_length=100, null=True, blank=True)
    expiry_date = models.DateField(null=True, blank=True)
    quantity_units = models.IntegerField(null=True, blank=True)  # units, not kg
    refrigeration_required = models.BooleanField(null=True, blank=True)
    cold_chain_maintained = models.BooleanField(null=True, blank=True)
    packaging_condition = models.CharField(
        max_length=20,
        choices=[
            ('intact', 'Intact'),
            ('minor_damage', 'Minor Damage'),
            ('major_damage', 'Major Damage')
        ],
        null=True, blank=True
    )
    donation_reason = models.CharField(
        max_length=50,
        choices=[
            ('near_expiry', 'Near Expiry'),
            ('surplus', 'Surplus Stock'),
            ('emergency_clearance', 'Emergency Clearance'),
            ('other', 'Other'),
        ],
        null=True, blank=True
    )
    controlled_substance = models.BooleanField(default=False)
    controlled_substance_confidence = models.FloatField(null=True, blank=True)
    viability_score = models.FloatField(null=True, blank=True)
    viability_label = models.IntegerField(null=True, blank=True)  # 0=Safe, 1=Marginal, 2=Unsafe
```

```bash
python manage.py makemigrations
python manage.py migrate
```

### 1e. Real-Time NGO Capacity Signal

Static NGO profiles are not enough for realistic matching — an NGO that had 200kg capacity yesterday may be full today. Add a live capacity field updated directly from the NGO dashboard.

```python
# users/models.py — add to CustomUser
current_food_capacity_kg = models.FloatField(default=0)       # updated daily by NGO
current_medicine_capacity_units = models.IntegerField(default=0)  # updated daily by NGO
```

This field is:
- Updated by the NGO from their dashboard before/after each collection
- Used as a **hard filter** in the RAG matcher before semantic scoring — an NGO with `current_capacity == 0` is never returned as a candidate regardless of semantic fit
- Distinct from `cold_storage_capacity_units` which is the total licensed capacity (static profile)

```python
# rag_service/medicine/matcher.py — hard filter before scoring
# Qdrant payload filter: current_medicine_capacity_units > 0
# Applied before cosine similarity — eliminates full NGOs entirely
```

NGO dashboard (React, Week 6) shows a simple capacity input they update each day. One field, one API call, makes matching dramatically more realistic.

```bash
python manage.py makemigrations
python manage.py migrate
```

### 1f. Extend LangGraph DonationState
```python
# agents/state.py
from typing import TypedDict, Optional, List

class DonationState(TypedDict):
    # Inherited food fields
    donation_id: str
    goods_type: str                    # NEW: 'food' or 'medicine'
    food_type: Optional[str]
    quantity_kg: float
    freshness_score: Optional[float]
    shap_explanation: dict
    is_valid: bool
    matched_ngos: List[dict]
    assigned_ngo: Optional[str]
    needs_escalation: bool
    escalation_count: int
    decision_trail: List[dict]

    # NEW medicine fields
    drug_name: Optional[str]
    batch_number: Optional[str]
    days_to_expiry: Optional[int]
    refrigeration_required: Optional[bool]
    controlled_substance: Optional[bool]
    controlled_substance_confidence: Optional[float]  # LLM confidence score
    viability_score: Optional[float]
    viability_label: Optional[int]     # 0=Safe, 1=Marginal, 2=Unsafe
    viability_shap: Optional[dict]
    medicine_verification_passed: Optional[bool]
    medicine_verification_notes: Optional[str]
```

**End of Week 1 checkpoint:** `docker-compose up` works, all 91 tests pass, `goods_type` field exists in DB, imports are clean.

---

## Phase 2 — Medicine Synthetic Dataset + Viability Model (Week 2)

**Goal: A trained, evaluated XGBoost medicine viability model with SHAP explainability.**

### 2a. Build the Synthetic Dataset
```python
# ml_service/medicine/dataset_builder.py
import numpy as np
import pandas as pd

def build_medicine_dataset(n_samples=5000, seed=42):
    rng = np.random.default_rng(seed)

    medicine_categories = ['antibiotic', 'vaccine', 'insulin', 'analgesic',
                           'antihypertensive', 'antidiabetic', 'vitamin', 'antacid']
    refrigeration_map = {
        'vaccine': True, 'insulin': True,
        'antibiotic': False, 'analgesic': False,
        'antihypertensive': False, 'antidiabetic': False,
        'vitamin': False, 'antacid': False
    }

    categories = rng.choice(medicine_categories, n_samples)
    refrigeration_required = np.array([refrigeration_map[c] for c in categories])

    df = pd.DataFrame({
        'medicine_category': categories,
        'refrigeration_required': refrigeration_required,
        'days_to_expiry': rng.integers(-10, 365, n_samples),
        'batch_age_days': rng.integers(0, 730, n_samples),
        'storage_temp_avg': np.where(
            refrigeration_required,
            rng.normal(5, 3, n_samples),    # refrigerated: target 2-8°C
            rng.normal(25, 5, n_samples)    # room temp: target 15-25°C
        ),
        'temp_variance': rng.uniform(0, 15, n_samples),
        'cold_chain_breaks': rng.poisson(0.5, n_samples),
        'humidity_pct': rng.normal(45, 15, n_samples).clip(10, 95),
        'transport_hours': rng.exponential(10, n_samples).clip(0, 72),
        'packaging_integrity': rng.binomial(1, 0.85, n_samples),  # 1=intact, 0=damaged
    })

    df['viability_label'] = df.apply(label_viability, axis=1)
    return df

def label_viability(row):
    if row['days_to_expiry'] <= 0:
        return 2  # Unsafe — expired
    if row['refrigeration_required'] and row['storage_temp_avg'] > 8:
        return 2  # Unsafe — cold chain failure for refrigerated medicine
    if row['cold_chain_breaks'] >= 3:
        return 2  # Unsafe — repeated cold chain breach
    if row['temp_variance'] > 12:
        return 1  # Marginal — high temperature instability
    if row['days_to_expiry'] <= 7:
        return 1  # Marginal — near expiry
    if row['packaging_integrity'] == 0:
        return 1  # Marginal — damaged packaging
    if row['humidity_pct'] > 70:
        return 1  # Marginal — high humidity exposure
    return 0  # Safe
```

**Target distribution to verify after generation:**
- Safe (0): ~55-60%
- Marginal (1): ~25-30%
- Unsafe (2): ~15-20%

If distribution is skewed, adjust Poisson λ and threshold values before training.

### 2b. Train the Viability Model
```python
# ml_service/medicine/trainer.py
# Same pattern as ml_service/food/trainer.py:
# - FeatureBuilder handles encoding + scaling
# - XGBoost with mlogloss objective (3-class)
# - GridSearchCV for hyperparameter tuning
# - Save to ml_service/medicine/models/viability_xgb_v1.json
```

Key difference from food model: `medicine_category` and `refrigeration_required` are the strongest features — SHAP will confirm this. Make sure categorical encoding handles all 8 medicine categories correctly.

### 2c. SHAP Explainability for Medicine
Same pattern as `ml_service/food/explainer.py`. The SHAP output feeds directly into the GenAI explainer:
- Food: *"Fresh — minimal storage delay, refrigerated, low-risk category"*
- Medicine: *"Marginal — near expiry window (6 days), packaging integrity compromised"*

### 2d. Evaluate and Record Real Numbers
```bash
python ml_service/medicine/evaluate.py
```
Record and commit these exact figures — they go in your README and interviews:
- Precision / Recall / F1 per class (Safe / Marginal / Unsafe)
- Macro-averaged ROC-AUC
- Confusion matrix

**End of Week 2 checkpoint:** `predictor.py` returns a viability label + SHAP dict for a sample medicine input. `evaluate.py` outputs real metrics.

---

## Phase 3 — Medicine Vision Intake + Extended GenAI Layer (Week 3)

**Goal: Donor can photograph a medicine box. AidFlow extracts drug name, expiry date, batch number automatically.**

### 3a. Extend Vision Intake for Medicine
```python
# genai_service/vision_intake.py — add medicine extraction path

MEDICINE_EXTRACTION_PROMPT = """
You are a pharmaceutical data extraction assistant.
Analyze this medicine packaging image and extract the following fields.
Return ONLY a JSON object, no other text.

{
  "drug_name": "string — generic or brand name visible on packaging",
  "batch_number": "string — lot/batch number",
  "expiry_date": "string — in YYYY-MM-DD format, convert from any format seen",
  "medicine_category": "one of: antibiotic, vaccine, insulin, analgesic, antihypertensive, antidiabetic, vitamin, antacid, other",
  "refrigeration_required": boolean,
  "estimated_quantity_units": integer,
  "packaging_condition": "one of: intact, minor_damage, major_damage",
  "extraction_confidence": float between 0 and 1
}

If a field is not visible or unreadable, use null.
"""

def extract_from_medicine_image(image_bytes: bytes) -> dict:
    # Same Base64 + Groq vision pattern as food extraction
    # Target model: meta-llama/llama-4-scout-17b-16e-instruct
    # Force JSON mode: response_format={"type": "json_object"}
    # Post-process: validate expiry_date format, clamp confidence 0-1
    pass
```

### 3b. Medicine Chat Intake
```python
# genai_service/chat_intake.py — extend for medicine descriptions
# Example input: "100 paracetamol tablets, expiry March 2026, stored at room temp, packaging intact"
# Output: structured dict matching Donation medicine fields
```

### 3c. Human-in-the-Loop Checkpoint (Non-Negotiable)
Same as AidFlow — vision/chat output auto-populates the form, donor confirms before submit. For medicine this is even more critical: a misread expiry date or wrong drug name has real safety consequences.

**End of Week 3 checkpoint:** Upload a real medicine box photo → form auto-populates with drug name, expiry, batch number → donor confirms → submission hits Django API with all medicine fields populated.

---

## Phase 4 — Dual RAG Schema for Medicine NGOs (Week 4)

**Goal: Replace food-only NGO matching with a domain-aware matcher that finds the right NGO for medicine based on licensing, cold storage, and capability.**

### 4a. Medicine NGO Capability Document Schema
```python
# Example medicine NGO capability document (embedded in Qdrant)
"""
Organisation: City Relief Medical Trust
Medicine licensed: Yes — registered under Drugs and Cosmetics Act
Cold storage capacity: 500 units, maintains 2-8°C
Handles controlled substances: No
Medicine categories accepted: antibiotics, analgesics, vitamins, antacids
Operating hours: 08:00-20:00 Mon-Sat
Reliability score: 87%
Location: Andheri West, Mumbai
"""
```

### 4b. Separate Qdrant Collections
- `ngo_food_profiles` — inherited from AidFlow
- `ngo_medicine_profiles` — new collection, same embedding model

Do not merge these into one collection. Medicine matching requires filtered search on `medicine_licensed=True` — Qdrant's payload filtering handles this cleanly on separate collections.

### 4c. Medicine-Specific Weighted Re-ranking
```python
# rag_service/medicine/matcher.py
# Re-ranking weights for medicine (different from food):
WEIGHTS = {
    'semantic_similarity': 0.35,  # Capability doc match
    'geographic_score': 0.20,     # Distance (less critical than food — medicine lasts longer)
    'cold_storage_score': 0.25,   # Critical for refrigerated medicine — higher weight than food
    'reliability_score': 0.20,    # Historical acceptance rate
}

# Hard filters applied BEFORE scoring (Qdrant payload filters):
# - medicine_licensed == True
# - IF refrigeration_required: cold_storage_capacity_units > 0
# - IF controlled_substance: handles_controlled_substances == True
```

**End of Week 4 checkpoint:** Submit a medicine donation → RAG matcher returns only licensed NGOs → cold storage filter eliminates unlicensed NGOs for insulin → ranked list returned to LangGraph.

---

## Phase 5 — Medicine Verification Agent (Week 5)

**The most important new engineering in AidFlow. This is what makes it unambiguously yours.**

### 5a. Hybrid Architecture — Rules First, LLM Second

```python
# agents/medicine_verification_agent.py

CONTROLLED_SUBSTANCE_SCHEDULE = {
    # Schedule H — prescription only
    "diazepam", "alprazolam", "lorazepam", "clonazepam",
    "tramadol", "codeine", "morphine", "oxycodone",
    "phenobarbitone", "phenytoin", "methylphenidate",
    # Schedule X — strict control
    "fentanyl", "buprenorphine", "methadone",
    # Common brand name mappings
    "valium",     # → diazepam
    "xanax",      # → alprazolam
    "ativan",     # → lorazepam
}

def medicine_verification_agent(state: DonationState) -> DonationState:
    drug_name = state['drug_name'].lower().strip()
    notes = []

    # --- LAYER 1: Hard Rule — Expiry ---
    if state['days_to_expiry'] is not None and state['days_to_expiry'] <= 0:
        state['medicine_verification_passed'] = False
        state['medicine_verification_notes'] = "Rejected: medicine is expired."
        return state

    # --- LAYER 2: Hard Rule — Viability Score ---
    if state.get('viability_label') == 2:
        state['medicine_verification_passed'] = False
        state['medicine_verification_notes'] = "Rejected: viability model flagged as unsafe."
        return state

    # --- LAYER 3: Deterministic Controlled Substance Check ---
    exact_match = drug_name in CONTROLLED_SUBSTANCE_SCHEDULE
    
    if exact_match:
        state['controlled_substance'] = True
        state['controlled_substance_confidence'] = 1.0
        notes.append("Controlled substance confirmed via regulatory schedule.")
    else:
        # --- LAYER 4: LLM Check — only for fuzzy/ambiguous names ---
        llm_result = llm_controlled_substance_check(drug_name)
        state['controlled_substance'] = llm_result['is_controlled']
        state['controlled_substance_confidence'] = llm_result['confidence']
        
        if llm_result['confidence'] < 0.7:
            # Low confidence → flag for manual review, do not auto-reject
            notes.append(
                f"Drug name '{drug_name}' unrecognized. "
                f"LLM confidence {llm_result['confidence']:.0%} — flagged for manual review."
            )
            state['controlled_substance'] = True  # Err on side of caution

    # --- LAYER 5: Marginal Viability Warning ---
    if state.get('viability_label') == 1:
        notes.append("Viability: Marginal — distribute within 24hrs only.")

    state['medicine_verification_passed'] = True
    state['medicine_verification_notes'] = " | ".join(notes) if notes else "Verification passed."
    return state


def llm_controlled_substance_check(drug_name: str) -> dict:
    """
    Only called when exact match fails.
    Returns: {"is_controlled": bool, "confidence": float, "reasoning": str}
    """
    prompt = f"""
    You are a pharmaceutical regulatory assistant.
    Is "{drug_name}" a controlled substance under Indian drug regulations 
    (Schedule H, H1, or X of the Drugs and Cosmetics Act)?
    
    Consider: brand names, spelling variations, combination drugs, salt forms.
    
    Return ONLY JSON:
    {{
        "is_controlled": true/false,
        "confidence": 0.0-1.0,
        "reasoning": "one sentence explanation"
    }}
    """
    # Call Groq Llama 3.3 70B in JSON mode
    # If API fails → default is_controlled=True, confidence=0.0 (fail safe)
```

### 5b. Extended LangGraph Orchestrator

```python
# agents/orchestrator.py — extended routing for multi-domain

from langgraph.graph import StateGraph, END

def route_by_goods_type(state: DonationState) -> str:
    return "medicine_verify" if state['goods_type'] == 'medicine' else "food_verify"

def route_after_medicine_verify(state: DonationState) -> str:
    return "match" if state['medicine_verification_passed'] else END

graph = StateGraph(DonationState)

graph.add_node("intake", intake_agent)
graph.add_node("food_verify", food_verification_agent)
graph.add_node("medicine_verify", medicine_verification_agent)
graph.add_node("match", matching_agent)
graph.add_node("logistics", logistics_agent)

graph.set_entry_point("intake")
graph.add_conditional_edges("intake", route_by_goods_type)

# Food path
graph.add_conditional_edges(
    "food_verify",
    lambda s: "match" if s['is_valid'] else END
)

# Medicine path
graph.add_conditional_edges("medicine_verify", route_after_medicine_verify)

# Shared path
graph.add_edge("match", "logistics")
graph.add_conditional_edges(
    "logistics",
    lambda s: "match" if s['needs_escalation'] else END
)

app = graph.compile()
```

### 5c. Rejected Donation Disposal Instructions

The pipeline currently returns `END` silently on failed verification. A pharmacy that submitted expired insulin needs a clear next step — not an abrupt stop. Add disposal instructions to the rejection state.

```python
# agents/state.py — add to DonationState
rejection_reason: Optional[str]
disposal_instruction: Optional[str]
```

```python
# agents/medicine_verification_agent.py — disposal lookup
DISPOSAL_INSTRUCTIONS = {
    'expired': (
        "This medicine cannot be redistributed. "
        "Please contact a CPCB-authorised biomedical waste handler for safe disposal. "
        "Find your nearest handler at: https://cpcb.nic.in/biomedical-waste/"
    ),
    'cold_chain_failure': (
        "Cold chain integrity could not be confirmed. "
        "This batch cannot be redistributed. Store securely and contact your "
        "drug inspector for guidance on compliant disposal."
    ),
    'unsafe_viability': (
        "The viability model has flagged this batch as unsafe for redistribution. "
        "Do not distribute. Contact a CPCB-authorised biomedical waste handler."
    ),
}

# In medicine_verification_agent, before returning on rejection:
state['rejection_reason'] = reason_key
state['disposal_instruction'] = DISPOSAL_INSTRUCTIONS[reason_key]
```

This is shown to the donor on the React dashboard as a clear, actionable message — not a generic error. It also references the actual Indian regulatory body (CPCB), which reads as genuine domain research in interviews.

### 5d. Cold Chain Inconsistency Detection

Donor self-reporting of cold chain status is an honest limitation. Partially mitigate it by flagging inconsistencies in the verification agent:

```python
# agents/medicine_verification_agent.py — add after Layer 2
# Layer 2b: Cold chain inconsistency check
if state.get('cold_chain_maintained') == True:
    if state.get('refrigeration_required') and state.get('storage_temp_avg', 0) > 8:
        # Donor claims cold chain maintained but reported temp exceeds safe range
        notes.append(
            "Cold chain inconsistency detected: donor reported maintenance "
            "but storage temperature exceeds safe threshold. Flagged as Marginal."
        )
        # Force viability to marginal minimum regardless of model output
        if state.get('viability_label', 2) < 1:
            state['viability_label'] = 1
```

Add a note to the medicine form (React, Week 6):
> *"Cold chain status is self-reported. AidFlow's viability model performs an independent check — conflicting signals will flag the donation for manual review."*

This turns a known limitation into a documented, handled edge case — which is the correct engineering response.

**End of Week 5 checkpoint:** Submit a "Diazepam 10mg" medicine donation → agent flags controlled substance via exact match → pipeline still proceeds but marks it for controlled-substance-capable NGOs only → submit "Dizepam" (misspelling) → LLM catches it → confidence 0.85 → flagged correctly → submit expired insulin → agent rejects with CPCB disposal instruction → submit insulin claiming cold chain maintained but with storage_temp_avg=12°C → inconsistency detected → viability forced to Marginal.

---

## Phase 6 — React + Tailwind Frontend (Week 6)

**Goal: Replace Django templates with a React frontend. This is the visual differentiator for the live demo URL.**

### 6a. Setup
```bash
# Inside AidFlow root
npx create-react-app frontend
cd frontend
npm install axios leaflet react-leaflet recharts @tailwindcss/forms
npx tailwindcss init
```

### 6b. Key Components to Build

**Donor Dashboard** — entry point after login. Shows two tabs conditionally:
- `[Donate Food]` — always visible to all donors
- `[Donate Medicine]` — visible only if `user.can_donate_medicine` is true (pharmacy, clinic, organisation)

Individual donors never see the medicine tab. No restriction message, no lock icon — the tab simply does not exist for them.

**`FoodDonorForm.jsx`** — food donation fields:
- Food type, quantity (kg), storage conditions, container type, hours since preparation, location (auto)

**`MedicineDonorForm.jsx`** — bulk medicine donation fields:
- Drug name (+ photo upload for batch OCR)
- Batch number (mandatory)
- Expiry date (mandatory)
- Quantity in units (minimum enforced by category — see below)
- Refrigeration required (toggle)
- Cold chain maintained during transport (toggle)
- Packaging condition (Intact / Minor damage / Major damage)
- Donation reason (Near expiry / Surplus stock / Emergency clearance / Other)
- Organisation name (auto-filled from profile)
- Contact person (auto-filled from profile)
- Location (auto via geocoding)

**Category-aware minimum quantity validation (Django serializer):**

A flat minimum of 50 units is logically wrong — 5 vials of insulin are worth more than 500 paracetamol tablets. Minimum thresholds are category-aware:

```python
# donations/serializers.py
MINIMUM_UNITS_BY_CATEGORY = {
    'vaccine':          5,
    'insulin':          5,
    'antibiotic':       50,
    'analgesic':        50,
    'antihypertensive': 30,
    'antidiabetic':     30,
    'vitamin':          100,
    'antacid':          100,
}

def validate_quantity_units(self, value):
    category = self.initial_data.get('medicine_category')
    minimum = MINIMUM_UNITS_BY_CATEGORY.get(category, 50)
    if value < minimum:
        raise serializers.ValidationError(
            f"Minimum donation for {category} is {minimum} units. "
            f"For smaller quantities, please contact your local NGO directly."
        )
    return value
```

The error message also handles the UX gracefully — it doesn't just reject, it redirects small donors to a direct NGO contact.

**`AgentDashboard.jsx`** — the most important component:
- Live pipeline status (Intake → Verify → Match → Logistics)
- Decision trail per donation (chronological, color-coded by agent)
- Controlled substance flags rendered visually
- Escalation count + current NGO being offered

**`MapView.jsx`** — Leaflet map showing:
- Donor location
- Available NGOs color-coded by type (food/medicine/both)
- Active donation with matched NGO highlighted

**`NGODashboard.jsx`** — NGO claim interface:
- Separate tabs for food and medicine donations
- Viability label badge (Safe / Marginal / Unsafe) prominently displayed
- SHAP explanation rendered as a readable sentence

### 6c. Django API CORS Configuration
```python
# config/settings.py
INSTALLED_APPS += ['corsheaders']
MIDDLEWARE = ['corsheaders.middleware.CorsMiddleware'] + MIDDLEWARE
CORS_ALLOWED_ORIGINS = ['http://localhost:3000']  # React dev server
```

**End of Week 6 checkpoint:** React app runs on `localhost:3000`, connects to Django on `localhost:8000`, donor can submit both food and medicine donations, agent dashboard renders decision trail in real time.

---

## Phase 7 — Tests + DevOps + Deployment (Week 7)

### 7a. Extend Test Suite
Target: 140+ passing tests (91 inherited + ~50 new)

New test files:
- `test_ml_medicine.py` — dataset builder, FeatureBuilder, viability predictor, SHAP explainer
- `test_rag_medicine.py` — Qdrant medicine collection mock, matcher weights, hard filters
- `test_agents.py` — extend with medicine verification: expired medicine rejected, controlled substance flagged, LLM fallback mocked

### 7b. Update Docker Compose
```yaml
# docker-compose.yml additions/changes
services:
  web:
    build: .
    # unchanged
  
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - web
  
  postgres:
    # unchanged
  
  redis:
    # unchanged
  
  qdrant:
    image: qdrant/qdrant
    ports:
      - "6333:6333"
    volumes:
      - qdrant_data:/qdrant/storage
```

### 7c. Deployment — Everything Free

| Service | Platform | Notes |
|---|---|---|
| Django API | Render free tier | Web service, connect to managed Postgres |
| React frontend | Render static site | Free, auto-deploy from `frontend/build/` |
| PostgreSQL | Render managed Postgres | Free tier — 1GB |
| Qdrant | Qdrant Cloud free tier | 1 cluster, 1GB — enough for demo |
| Redis | Render Redis | Free tier |

**Update `CORS_ALLOWED_ORIGINS`** to include the Render frontend URL before deploying.

### 7d. GitHub Actions CI Update
```yaml
# .github/workflows/ci.yml — add medicine test coverage
- name: Run medicine ML tests
  run: pytest tests/test_ml_medicine.py -v

- name: Run medicine RAG tests  
  run: pytest tests/test_rag_medicine.py -v
```

**End of Week 7 checkpoint:** Live URL exists. `github.com/ShivamKumar-666/AidFlow` has a README with the live link, attribution, and real eval numbers for both models.

---

## Week-by-Week Timeline

| Week | Focus | Demo-able After? |
|---|---|---|
| 1 | Repo setup, architecture migration, model + state extension | Yes — AidFlow runs under AidFlow repo |
| 2 | Synthetic dataset + medicine viability model + SHAP | Yes — show viability prediction with real numbers |
| 3 | Medicine vision intake + chat intake extension | Yes — photo of medicine box → structured extraction |
| 4 | Dual RAG schema + medicine NGO matcher | Yes — semantic match filtered by licensing + cold storage |
| 5 | Medicine Verification Agent + extended LangGraph | Yes — controlled substance detection demo |
| 6 | React + Tailwind frontend | Yes — live URL with clean UI |
| 7 | Tests + Docker + Render deployment | Yes — 140+ tests, live deployment URL |

---

## What's Deliberately Excluded from v1

| Feature | Reason |
|---|---|
| Clothing / hygiene goods | No forcing function — no expiry, no safety risk, matching degrades to proximity search |
| Demand forecasting | No historical claims data — model would be meaningless |
| Mobile app | Out of scope |
| Voice input | Adds complexity without proportional demo value |
| Stripe / payments | Not a commerce platform |

---

## Interview Narrative

- **Architecture:** *"Forked AidFlow, a group project I co-built, and extended it into a multi-domain redistribution platform. The food layer is inherited — everything in the medicine pipeline is original."*
- **Domain modelling:** *"Medicine donations in AidFlow are scoped to bulk donors — pharmacies, clinics, hospitals. A donor_type field gates access to the medicine flow without adding a separate role. Individuals donating food and a pharmacy donating surplus antibiotics share one account type, one registration flow, different dashboard views."*
- **Realistic matching:** *"NGO capacity is a real-time field updated from their dashboard — the RAG matcher applies a hard capacity filter before semantic scoring, so a full NGO is never returned as a candidate regardless of semantic fit."*
- **Regulatory awareness:** *"Rejected donations don't just fail silently — the agent returns category-specific disposal instructions referencing CPCB-authorised biomedical waste handlers for expired or unsafe medicine. Cold chain inconsistencies are detected by cross-checking donor self-reporting against submitted temperature data."*
- **Minimum quantity logic:** *"Quantity minimums are category-aware — 5 vials of insulin versus 100 vitamin tablets. A flat threshold would be logically wrong given the value-per-unit difference across medicine categories."*
- **ML:** *"Built a medicine viability model on a synthetically engineered dataset modeled from WHO cold chain guidelines. XGBoost with SHAP explainability, evaluated at [real numbers]. Note: near-ceiling metrics reflect rule-derived synthetic labels; validates pipeline correctness, not real-world generalization."*
- **Agentic AI:** *"Extended the LangGraph orchestrator with a hybrid Medicine Verification Agent — deterministic rules for known controlled substances, LLM fallback only for ambiguous drug names where a static list would miss brand names and spelling variants."*
- **Why hybrid?** *"Hallucination is an unacceptable failure mode in a safety-compliance flow. The LLM is an assistant, not the authority."*

That last answer about the hybrid agent is the one that makes senior engineers lean forward.

---

## Risk Elimination Plan

Risks fall into three categories: **eliminatable** (fixed permanently with a one-time action), **reducible** (mitigated but not zero), and **inherent** (architectural boundaries, documented not solved). Each eliminatable risk below has a checklist item placed in the phase where it must be closed — treat these as hard gates before moving to the next phase.

### Eliminatable — Closed Permanently

| Risk | Eliminated By | Phase | Verification Step |
|---|---|---|---|
| Synthetic dataset produces trivial model (all Safe) | Generate dataset, check class distribution BEFORE training any model | Phase 2, Day 1 | `df['viability_label'].value_counts(normalize=True)` must show 50-60% / 25-30% / 15-20% split. If skewed, adjust Poisson λ and re-run. Do not proceed to `trainer.py` until this passes. |
| Stale import names breaking tests | Carry clean import paths from AidFlow into AidFlow from the first commit | Phase 1, Day 1 | Run full `pytest` suite immediately after repo setup, before any new code is written. 0 import errors required to proceed. |
| React build not connecting to Django in production | Set `REACT_APP_API_URL` as environment variable in Render static site config, never hardcode `localhost:8000` anywhere in `frontend/src/` | Phase 6 + Phase 7 | `grep -r "localhost:8000" frontend/src/` must return zero results before deployment. Test against deployed Django URL, not local, before calling Phase 7 done. |
| Two Qdrant collections drift out of sync | Build `/admin/sync-ngo-profiles` management command in the SAME week as the RAG layer, not later | Phase 4 | Run the sync command and verify both `ngo_food_profiles` and `ngo_medicine_profiles` collection counts match the NGO table row counts in Postgres. Add this as a pre-demo checklist item, run it every time before recording or presenting. |
| Disposal instruction URLs go stale | Use `https://cpcb.nic.in` homepage only, never a deep link | Phase 5 | One-line check during `DISPOSAL_INSTRUCTIONS` dict creation — no path beyond the domain root. |
| Category-aware minimum units (flat 50 wrong) | Already fixed via `MINIMUM_UNITS_BY_CATEGORY` lookup | Phase 3 | Already resolved — verify serializer test covers all 6 categories with correct minimums. |

### Reducible — Mitigated to Near-Zero for Demo/Interview Context

| Risk | Mitigation | Residual Risk |
|---|---|---|
| Groq free tier rate limits during demo | Redis cache of LLM verification results by normalized drug name. Pre-seed cache with 20 common drug names before any demo or interview | Near-zero for demo (controlled environment). Real production risk remains. |
| NGO capacity field never updated | Seed demo NGOs with realistic capacity values, show last-updated timestamp on dashboard | Near-zero for demo (you control the seed data). Real production risk remains — cannot force real NGOs to update. |

### Inherent — Architectural Boundaries, Documented Not Solved

| Risk | Why It Cannot Be Eliminated | Prepared Interview Answer |
|---|---|---|
| Cold chain self-reporting fraud | A donor who lies consistently (claims maintained + reports a plausible fake temperature) cannot be caught by any client-side validation | *"Inconsistency detection catches conflicting signals, not deliberate consistent fraud. Production would require IoT temperature loggers attached to shipments — that's outside v1 scope."* |
| LLM hallucination on novel/ambiguous drug names | Irreducible risk in any LLM-based classification system for out-of-distribution inputs | *"The hybrid agent fails safe to flagging on low confidence rather than clearing. Production would validate against the live CDSCO drug database via API instead of LLM judgment."* |

---

## Pre-Demo Checklist (Run Before Every Recording or Viva)

```bash
# 1. Verify dataset distribution was correct at training time
cat ml_service/medicine/models/training_metrics.json | grep "class_distribution"

# 2. Run full test suite — zero failures required
pytest -v

# 3. Sync Qdrant collections
python manage.py sync_ngo_profiles

# 4. Verify no hardcoded localhost in frontend build
grep -r "localhost:8000" frontend/src/ || echo "CLEAN"

# 5. Warm the Redis cache for common drug names
python manage.py warm_drug_cache

# 6. Confirm seeded NGO capacity values are realistic and non-zero
python manage.py shell -c "from users.models import CustomUser; print(CustomUser.objects.filter(role='ngo').values('organisation_name','current_medicine_capacity_units'))"
```

Run this checklist top to bottom every single time before a demo, recording, or viva session. Five minutes of verification prevents the most embarrassing failure mode — a live demo breaking on something that was already fixed weeks ago but silently regressed.
