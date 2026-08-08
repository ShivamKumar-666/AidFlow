# AidFlow — Multi-Domain Essential Goods Redistribution Platform
### Autonomous, Multi-Agent Food & Medicine Redistribution Orchestration System

**Status: Production-Ready ✅ | Django System Check: 0 Issues | Security: Hardened**

**AidFlow** is a full-stack, agentic platform that extends food waste redistribution into a broader essential-goods ecosystem — adding pharmaceutical viability modeling, a hybrid Medicine Verification Agent, and a dual RAG schema alongside the existing food rescue pipeline.

The system automates the routing of surplus goods (food and medicine) from donors (restaurants, grocery stores, pharmacies, clinics) to NGOs and relief organizations — reducing waste while maximizing social impact.



---

## 🌟 Key Features

| Feature | Description | Origin |
|---|---|---|
| **Multimodal GenAI Intake** | Photo upload (Groq Llama Vision OCR) or conversational text intake — extracts structured fields automatically | Extended |
| **Food Freshness Prediction** | XGBoost model predicting freshness score from temporal + sensory inputs with SHAP explainability | Inherited |
| **Medicine Viability Modeling** | XGBoost viability model (3-class: Safe/Marginal/Unsafe) trained on a synthetically engineered pharmaceutical dataset | ★ Original |
| **Hybrid Medicine Verification Agent** | LangGraph node using deterministic rules for known controlled substances, LLM fallback only for ambiguous drug names | ★ Original |
| **Dual RAG Schema** | Separate Qdrant collections for food NGOs and medicine-capable NGOs, with domain-specific weighted re-ranking | Extended |
| **Hard Capacity Filtering** | NGO capacity is a live field updated from the NGO dashboard — full NGOs are never returned as candidates | ★ Original |
| **SHAP Explainability** | Feature contributions surfaced per prediction, translated into natural language for NGOs | Inherited + Extended |
| **Live Agent Dashboard** | React dashboard polling real agent run history (`GET /api/donations/agent-runs/latest/`), decision trails, and pipeline status | ★ Original |
| **CPCB Disposal Instructions** | Rejected medicine donations receive category-specific disposal instructions referencing CPCB-authorised handlers | ★ Original |
| **Cold Chain Inconsistency Detection** | Flags conflicting donor self-reports vs. submitted temperature data | ★ Original |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    REACT FRONTEND (Vite)                        │
│  DonorDashboard · MedicineDonorForm · AgentDashboard · MapView  │
└────────────────────────────────┬────────────────────────────────┘
                                 │ REST API (CORS + credentials)
┌────────────────────────────────▼────────────────────────────────┐
│              DJANGO REST FRAMEWORK + POSTGRESQL                  │
│       Auth · Donations · Users · AgentRun audit trail           │
└────────────────────────────────┬────────────────────────────────┘
                                 │
┌────────────────────────────────▼────────────────────────────────┐
│             LANGGRAPH MULTI-AGENT STATE MACHINE                 │
│                                                                 │
│   [Intake] ──► route_by_goods_type                              │
│                    │ food              │ medicine               │
│            [Food Verify]      [Medicine Verify ★]               │
│                    └──────────┬────────┘                        │
│                          [Match] ──► [Logistics]                │
│                             (self-loop on escalation)           │
└───────┬───────────────────────┬──────────────────┬─────────────┘
        │                       │                  │
┌───────▼───────┐    ┌──────────▼──────┐  ┌───────▼────────┐
│   ML LAYER    │    │   GENAI LAYER   │  │   RAG LAYER    │
│  XGBoost Food │    │  Llama Vision   │  │  food_profiles │
│  XGBoost Med★ │    │  Chat Intake    │  │  med_profiles★ │
│  SHAP Engines │    │  JSON Mode      │  │  Qdrant        │
└───────────────┘    └─────────────────┘  └────────────────┘

  ★ = Original to AidFlow
```

---

## 📁 Repository Structure

```
AidFlow/
├── config/                    # Django project settings, CORS, security
├── donations/                 # Donation model (food + medicine fields), serializers, views
│   └── management/commands/   # sync_ngo_profiles · warm_drug_cache
├── users/                     # CustomUser: donor_type, NGO medicine capabilities, live capacity
├── ml_service/
│   ├── food/                  # XGBoost freshness model + SHAP + FeatureBuilder (inherited)
│   └── medicine/              # ★ Viability model, SHAP explainer, synthetic dataset builder
│       └── models/            # viability_xgb_v1.json · metrics_v1.json
├── genai_service/             # Llama Vision + chat intake (extended for medicine OCR)
├── rag_service/
│   ├── food/                  # NGO food profile embeddings + matcher (inherited)
│   └── medicine/              # ★ Medicine NGO profiles + capacity/licensing matcher
├── agents/
│   ├── state.py               # Extended DonationState (goods_type + all medicine fields)
│   ├── orchestrator.py        # LangGraph graph with conditional medicine routing
│   ├── matching_agent.py      # Routes to food or medicine RAG based on goods_type
│   ├── medicine_verification_agent.py  # ★ Hybrid rules + LLM
│   └── ...                    # intake, food verification, logistics agents
├── frontend/                  # ★ React + Vite frontend
│   └── src/
│       ├── components/        # DonorDashboard · MedicineDonorForm · AgentDashboard · MapView · NGODashboard
│       ├── pages/             # Home · Dashboard · Donate (routed via React Router)
│       └── App.jsx            # Router with CSRF-aware fetch configuration
├── tests/                     # Pytest suite covering ML, GenAI, RAG, and Agents
├── Dockerfile
└── docker-compose.yml         # Django · PostgreSQL · Redis · Qdrant
```

---

## 🤖 Medicine Pipeline (Original)

The medicine pipeline is the core original contribution of AidFlow. It runs parallel to the inherited food pipeline, triggered whenever `goods_type == "medicine"`.

### Verification Agent — Hybrid Architecture

The `medicine_verification_agent` uses **deterministic rules first, LLM fallback only when necessary** — hallucination is an unacceptable failure mode in a safety-compliance context.

```
1. Hard Rule    → Expired? → REJECT + CPCB disposal instruction
2. Hard Rule    → Viability model flagged Unsafe (label=2)? → REJECT
3. Exact Match  → Drug name in CONTROLLED_SUBSTANCE_SCHEDULE? → flag, continue
4. LLM Fallback → Only for ambiguous names (e.g. "Dizepam"). Confidence < 0.7 → flag for manual review
5. Cold Chain   → Donor says maintained but storage_temp_avg > 8°C? → Force Marginal
6. Marginal     → Viability label=1? → Add "distribute within 24hrs" warning
```

### Medicine Viability Model

> **Accuracy Caveat:** Near-ceiling metrics (99.4% accuracy, 0.9999 ROC-AUC) reflect rule-derived synthetic labels; validates pipeline correctness, not real-world generalization.

| Metric | Value |
|---|---|
| Accuracy | 99.4% |
| ROC-AUC (weighted) | 0.9999 |
| Classes | 0 = Safe · 1 = Marginal · 2 = Unsafe |
| Features | `days_to_expiry`, `cold_chain_breaks`, `storage_temp_avg`, `temp_variance`, `humidity_pct`, `medicine_category`, `refrigeration_required`, `packaging_integrity`, `batch_age_days`, `transport_hours` |

### RAG Matching Weights (Medicine vs Food)

| Signal | Food Weight | Medicine Weight | Rationale |
|---|---|---|---|
| Semantic Similarity | 0.40 | 0.35 | Slightly less dominant for medicine |
| Geographic Score | 0.30 | 0.20 | Distance less critical — medicine lasts longer |
| Cold Storage Score | — | 0.25 | Critical for refrigerated medicine |
| Reliability Score | 0.15 | 0.20 | Historical acceptance rate |
| Capacity Score | 0.15 | — | Handled via hard filter pre-scoring |

**Hard filters applied before scoring:** `medicine_licensed == True`, `current_medicine_capacity_units > 0`, and for controlled substances: `handles_controlled_substances == True`.

---

## 🚀 Getting Started

### Prerequisites
- Docker and Docker Compose
- Python 3.10+ (if running without Docker)
- A [Groq API Key](https://console.groq.com/) for GenAI features

### Environment Setup

Create a `.env` file in the project root:

```env
DEBUG=1
SECRET_KEY=<generate with: python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())">
GROQ_API_KEY=your_groq_api_key
POSTGRES_DB=aidflow
POSTGRES_USER=aidflow
POSTGRES_PASSWORD=your_secure_password
QDRANT_URL=http://qdrant:6333
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

> **Security note:** The `SECRET_KEY` validator will reject any key matching insecure patterns (`change-me`, `your_key_here`, `example`, etc.). Always generate a fresh key.

### Running with Docker (Recommended for Windows)

For Windows users, we have created one-click batch scripts for ease of use.

```bash
# 1. Clone and enter the directory
git clone https://github.com/ShivamKumar-666/AidFlow.git
cd AidFlow

# 2. First-time setup (Builds the Docker images and installs dependencies)
Double-click: rebuild.bat

# 3. Daily Start (Starts everything in seconds)
Double-click: start.bat
```

This automatically starts and migrates:
- **Django API** at `http://localhost:8000`
- **React Frontend** at `http://localhost:5173` (Opens automatically)
- **PostgreSQL** at `localhost:5432`
- **Redis** at `localhost:6379`
- **Qdrant Vector DB** at `localhost:6333`

To completely stop all servers, simply double-click `stop.bat`.

*(Note: The `start.bat` script automatically runs `python manage.py migrate` for you!)*

If you need to manually sync data, you can run:
```bash
# Sync NGO profiles to Qdrant (both food + medicine collections)
docker-compose exec web python manage.py sync_ngo_profiles

# Warm Redis drug cache for common controlled substances
docker-compose exec web python manage.py warm_drug_cache
```

### Running Locally (Without Docker)

```bash
# Backend
python -m venv venv && venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver

# Frontend (separate terminal)
cd frontend
npm install
npm run dev
```

---

## 👑 Administrator Guide

The Django Admin Panel gives you complete control over users, donations, and system data.

### Accessing the Admin Panel
1. Make sure your backend is running (`start.bat`).
2. Visit **http://localhost:8000/admin/** in your browser.

### How to Create an Admin

**Method 1: Upgrade an existing user (UI)**
1. Log into the Admin Panel.
2. Click on **Users**.
3. Click on the username you want to promote.
4. Check **Staff status** (allows them to log into the admin panel).
5. Check **Superuser status** (gives them unrestricted God-mode).
6. Click **Save**.

**Method 2: Create a brand new admin from scratch (Terminal)**
Run this command in a new terminal window inside the `AidFlow` folder:
```bash
docker-compose exec web python manage.py createsuperuser
```
You will be prompted to enter a username, email, and password. Once created, you can instantly log in.

---

## 🧪 Tests

```bash
# Run full test suite
docker-compose exec web pytest -v

# Run specific test modules
pytest tests/test_ml_medicine.py -v       # Medicine viability model
pytest tests/test_rag_medicine.py -v      # Medicine NGO matcher
pytest tests/test_agents.py -v            # LangGraph orchestration
```

The test suite covers:
- **Models:** CustomUser profiles, Donation multi-domain constraints
- **Food ML:** Feature transforms, freshness prediction, SHAP runs
- **Medicine ML:** ★ Viability modeling, pharmaceutical SHAP, FeatureBuilder
- **GenAI:** Llama extraction + medicine OCR (mocked API)
- **RAG Food:** Qdrant upserts, distance/capacity matcher
- **RAG Medicine:** ★ Licensing filters, cold storage hard filter, controlled substance filter
- **Agents:** LangGraph routing, medicine verification (expired, controlled, LLM fallback, cold chain)

---

## 🔌 Key API Endpoints

| Method | URL | Description |
|---|---|---|
| `POST` | `/api/donations/create/` | Submit food or medicine donation |
| `GET` | `/api/donations/list/` | List donations (role-filtered) |
| `PATCH` | `/api/donations/update/<id>/` | NGO claims a donation |
| `GET` | `/api/donations/agent-runs/latest/` | ★ Latest agent pipeline run (live dashboard) |
| `POST` | `/api/genai/vision/medicine/` | OCR a medicine box photo → structured fields |
| `POST` | `/api/genai/chat/` | Extract fields from text description |
| `GET` | `/api/ml/predict/` | Food freshness prediction |
| `POST` | `/api/agents/run/` | Manually trigger LangGraph pipeline |

All endpoints require authentication (`credentials: 'include'` for cross-origin requests).

---

## 🔒 Security

- **Secret key validation:** Django startup rejects weak `SECRET_KEY` values at boot time
- **CSRF protection:** All frontend `POST` requests include `X-CSRFToken` headers
- **Cross-origin credentials:** `CORS_ALLOW_CREDENTIALS = True` with explicit origin allowlist
- **Git hygiene:** `.env` has been purged from git history via `git filter-repo`
- **`.gitignore`:** Covers `.env`, model weights (`.pkl`, `.json`), Python cache, and frontend build artifacts

---

## 🛠️ Tech Stack

| Component | Tool | Notes |
|---|---|---|
| Backend | Django 4.2 + DRF | REST API, CSRF, session auth |
| Frontend | React + Vite | CSRF-aware fetch, React Router, Recharts, Leaflet |
| Food ML | XGBoost + SHAP | Built for AidFlow — food freshness layer |
| Medicine ML | XGBoost + SHAP | ★ Original — synthetic pharmaceutical dataset |
| GenAI | Groq Llama 3.3 70B + Vision | Inherited + extended for medicine box OCR |
| RAG | Qdrant + `all-MiniLM-L6-v2` | Dual schema: food + medicine collections |
| Orchestration | LangGraph | Extended with Medicine Verification node |
| Database | PostgreSQL | AgentRun audit trail, donation history |
| Cache | Redis | Drug verification result cache |
| DevOps | Docker Compose + GitHub Actions CI | Full local service stack |
| Deployment | Render (API + Static) + Qdrant Cloud | Free tier throughout |

---

## 📋 Pre-Demo Checklist

Run this before every demo, recording, or viva session:

```bash
# 1. Verify medicine model class distribution was correct at training time
cat ml_service/medicine/models/metrics_v1.json | python -c "import sys,json; d=json.load(sys.stdin); print(d['class_distribution'])"

# 2. Run full test suite — zero failures required
pytest -v

# 3. Sync Qdrant NGO profiles (food + medicine)
python manage.py sync_ngo_profiles

# 4. Verify no hardcoded localhost in frontend
grep -r "localhost:8000" frontend/src/ || echo "CLEAN"

# 5. Warm Redis drug cache
python manage.py warm_drug_cache

# 6. Confirm NGO capacity values are non-zero
python manage.py shell -c "from users.models import CustomUser; print(list(CustomUser.objects.filter(role='ngo').values('username','current_medicine_capacity_units')))"
```

---

## Attribution

## Attribution

AidFlow is a fully independent multi-domain redistribution platform built with Django, LangGraph, React, and XGBoost. All logic across the food and medicine domains — including the hybrid Verification Agents, RAG schemas, and GenAI intake — are custom built for AidFlow.

