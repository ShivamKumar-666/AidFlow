# AidFlow: Hidden Features & System Architecture

While the React frontend provides a seamless experience for donors and NGOs, AidFlow is powered by a complex, production-grade backend. This document outlines the hidden dashboards, background services, and administrative controls that are not visible to standard users.

## 1. Hidden Dashboards & Portals

### The Django Admin Panel ("God Mode")
**Access:** `http://localhost:8000/admin/`

The Django Admin panel is the central control room for the platform. While the "look and feel" of this dashboard is a generic industry standard provided by Django, the data inside it is 100% unique to AidFlow:
- **Agent Runs Logging:** You can view a raw audit log of exactly what the LangGraph AI Agents were "thinking" when they processed a donation. If a medicine was rejected, the exact decision-making trail (e.g., failed cold-chain check, expired, LLM fallback) is permanently logged here.
- **User & NGO Management:** You can manually override an NGO's live capacity, change a user's role, or revoke access (`is_active` toggle).
- **Staff Status vs Superuser:** You can elevate regular users to "Staff" (allowing them to see this dashboard) or "Superuser" (giving them unrestricted access to all data).

### The Qdrant AI Dashboard
**Access:** `http://localhost:6333/dashboard`

AidFlow uses Qdrant, a highly advanced Vector Database, to mathematically calculate which NGO is the best match for a donation. 
- You can look directly inside the "brain" of the AI by accessing this secret dashboard.
- It exposes the raw mathematical vectors and collections (`food_profiles` and `med_profiles`) that power the RAG (Retrieval-Augmented Generation) pipeline.

---

## 2. Custom Background Commands (Explicitly Unique to AidFlow)

When adding new NGOs or updating the medicine rules, the AI needs to be manually synchronized. These commands do not exist in standard Django applications; they were custom-coded specifically for AidFlow's unique logic.

To run these, open a terminal in the project folder and execute:

* `docker-compose exec web python manage.py sync_ngo_profiles`
  * **What it does:** Forces the system to read all NGOs from the PostgreSQL database, calculate their capacities, vectorize their profiles, and update the Qdrant AI brain so the matching algorithm is fully up to date.
* `docker-compose exec web python manage.py warm_drug_cache`
  * **What it does:** Forces the system to memorize the list of dangerous/controlled medicines into the high-speed Redis cache, allowing the Verification Agent to instantly flag restricted substances without hallucinating.

---

## 3. Background Processing (Celery & Redis)

If you monitor your terminal when starting AidFlow, you will see a `celery_worker` running in the background alongside a `redis` server.

- **Why it exists:** When a user uploads a photo of a medicine box, the Groq Llama Vision model takes a few seconds to run OCR and extract the text. If this happened on the main web thread, the user's browser would freeze.
- **How it works:** Celery (a generic industry-standard task manager) intercepts these heavy AI processing tasks and handles them invisibly in the background. Once the AI finishes its analysis, the results are seamlessly updated in the database.

---

## Generic Infrastructure vs. Unique AidFlow Logic

It is important to distinguish what parts of the system are standard infrastructure versus what is custom AidFlow intellectual property:

| Component | Standard Industry Infrastructure | Explicitly Unique to AidFlow |
|-----------|----------------------------------|------------------------------|
| **Database Dashboards** | The visual UI of Django Admin & Qdrant Dashboard. | The LangGraph `AgentRun` tables, NGO capacities, and mathematically weighted RAG collections. |
| **Background Processing** | The Celery worker and Redis cache mechanisms. | The Python scripts (`sync_ngo_profiles`, `warm_drug_cache`) dictating exactly *what* is processed. |
| **Routing** | LangGraph orchestration framework. | The deterministic hybrid rules (checking expiration, CPCB disposal rules, and cold-chain integrity) before falling back to LLMs. |
