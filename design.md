# AidFlow — Claude Design Prompt

> Copy each numbered message block into Claude in order. Wait for the full response before sending the next one.

---

## ⚠️ Pre-flight note (read before pasting)

- This is a **React + Vite + Tailwind CSS** project — do NOT use create-react-app.
- The `_redirects` file (`frontend/public/_redirects`) has already been created with `/* /index.html 200` — this prevents Render static-site 404s on hard refresh.
- All API endpoints already exist in Django — Claude just needs to call the right URLs.
- Use `import.meta.env.VITE_API_BASE_URL` (Vite syntax) for the API base, defaulting to `http://localhost:8000`.

---

## Message 1 — Paste this first

```
This is a React + Vite + Tailwind CSS project. Do not use create-react-app.
Generate each file separately, starting with LandingPage.jsx and AuthPage.jsx only.

You are designing a complete, production-quality React + Tailwind CSS frontend for
AidFlow — an AI-powered multi-domain essential goods redistribution platform.
AidFlow routes surplus food (from restaurants, homes) and medicine (from pharmacies,
clinics, hospitals) to NGOs using a LangGraph multi-agent AI pipeline with XGBoost
ML models and SHAP explainability.

---

## DESIGN SYSTEM

Aesthetic: "Medical Command Center" — dark, premium, data-rich.

Color palette (CSS variables):
  --bg-base: #0a0f1e         /* deep navy, near-black */
  --bg-panel: #111827        /* panel backgrounds */
  --bg-card: #1a2235         /* card backgrounds */
  --border: #1e2d40          /* subtle borders */
  --accent-medicine: #06b6d4 /* cyan-500 — medicine domain */
  --accent-food: #10b981     /* emerald-500 — food domain */
  --accent-danger: #f43f5e   /* rose-500 — rejections, alerts */
  --accent-warn: #f59e0b     /* amber-500 — marginal viability */
  --text-primary: #f1f5f9    /* near-white */
  --text-muted: #64748b      /* slate-500 */

Typography: Inter font from Google Fonts
  - Page titles: 700-800 weight, tight letter-spacing
  - Labels: 500, uppercase, 0.08em tracking
  - Body: 400, 0.95rem

Glassmorphism panels:
  background: rgba(255,255,255,0.04)
  backdrop-filter: blur(16px)
  border: 1px solid rgba(255,255,255,0.08)
  border-radius: 16px

---

## PAGE 1: LandingPage.jsx (public, no auth required)

- Fixed dark glassmorphism navbar: "💊 AidFlow" logo left, "Login" + "Get Started" buttons right
- Hero section: full-viewport dark gradient (navy → deep blue-green), large headline
  "Don't Waste Food or Medicine. Rescue It With AI." — "Rescue It With AI" in cyan gradient text
- Floating animated background: slow-moving gradient orbs in CSS (no libraries)
- Stats bar below hero: 4 animated counters — "5,000+ Medicine Records", "99.4% Viability Accuracy",
  "10+ ML Features", "5 Agent Nodes" — white numbers, muted labels, animate from 0 on scroll
- "How It Works" section: 3 step cards — Submit → AI Verifies → NGO Claims —
  each with a glowing icon (cyan for medicine steps, emerald for food steps), scroll-reveal animation
- Feature grid: 6 glassmorphism cards — Dual ML Models, Medicine Verification Agent (hybrid
  rules + LLM), SHAP Explainability, Live Map, Agent Dashboard, Multi-Role System
- CTA section: dark gradient, large "Ready to Make an Impact?" headline, single button
- Footer: bg-gray-950, logo, nav links, "© 2026 AidFlow. Final Year Project."
- All "Get Started", "Login", "Donate" buttons navigate to /auth using useNavigate

## PAGE 2: AuthPage.jsx (public, redirects to dashboard if already logged in)

- Full dark gradient background (navy to teal-900)
- Centered glass card: 800px wide, 560px tall, border-radius 20px, deep shadow
- Sliding panel animation: LEFT half = login form, RIGHT half = signup form,
  with a sliding green-teal gradient overlay panel that moves between the two sides
  (same animation as the classic "sign in / sign up" sliding panel UI — CSS transition based)
- Login form fields: username, password (show/hide eye toggle)
- Signup form fields: username, email, role dropdown (🏠 Donor / 🏢 NGO), password (show/hide)
- Both forms: emerald gradient submit button, loading spinner state, disabled during submission
- Back button top-left: "← Back to Home" links to /landing
- Toast notifications: slide in from top-right, auto-dismiss 3.5s, success=emerald, error=rose
- On login success: fetch GET /api/me/ with credentials:'include', then navigate to / if donor or /ngo if NGO
- On register success: show toast "Account created! Please Sign In." and switch to login panel
- API calls:
  - Login: POST http://localhost:8000/login/ (x-www-form-urlencoded, include CSRF token from cookie)
  - Register: POST http://localhost:8000/api/users/api/register/ (JSON body)
  - Current user: GET http://localhost:8000/api/me/ (credentials: include)
- Use import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000' for all API calls
- Include getCookie('csrftoken') helper for CSRF

---

## COMPONENT SPECS (apply to both pages)

Buttons:
  Primary (food): linear-gradient(135deg, #059669, #047857)
  Primary (medicine): linear-gradient(135deg, #0891b2, #0e7490)
  All: border-radius 12px, font-weight 700, hover translateY(-2px) + stronger shadow, active scale(0.97)

Form Inputs (AuthPage):
  background: rgba(255,255,255,0.05)
  border: 1px solid rgba(255,255,255,0.1)
  border-radius: 10px, color: #f1f5f9
  focus: border-cyan-500 + box-shadow: 0 0 0 3px rgba(6,182,212,0.15)

Micro-animations:
  - Stat counters: count up from 0 using requestAnimationFrame on IntersectionObserver trigger
  - Scroll-reveal: opacity 0 → 1, translateY(30px) → 0, triggered by IntersectionObserver
  - Cards: translateY(-4px) + shadow-lift on hover, 200ms ease
  - Toast: slide in from right, fade out

Make this WOW. This is a final-year portfolio project. It needs to look like a real production SaaS product, not a student project.
```

---

## Message 2 — After Message 1 is complete

```
Now generate these 3 files:

1. src/components/Sidebar.jsx
2. src/components/StatusBadge.jsx
3. src/pages/DonorDashboard.jsx

SIDEBAR SPECS:
- width: 240px, fixed left, height: 100vh
- background: #0d1526, border-right: 1px solid #1e2d40
- Top: "💊 AidFlow" logo + user's name/role below it in muted text
- Nav items (44px height each, full width):
    Dashboard (home icon) → /
    Donate Food (leaf icon) → /donate-food
    Donate Medicine (pill icon) → /donate-medicine  [HIDDEN if !user.can_donate_medicine]
    Logistics Map (map pin icon) → /map
    Agent Pipeline (shield icon) → /agent
- Logout button at bottom (LogOut icon), calls POST /logout/ then clears user state
- Active state: left 3px cyan border + bg-cyan-500/10 + text-cyan-400
- Hover: translateX(4px), bg-white/5, 200ms transition
- Props: { user, onLogout, activePath }

STATUS BADGE SPECS:
- Props: { status } where status is one of: Fresh, Marginal, Spoiled, Safe, Unsafe, Claimed, Matched, Pending
- Fresh/Safe → emerald: bg-emerald-500/20 text-emerald-400 border border-emerald-500/30
- Marginal → amber: bg-amber-500/20 text-amber-400 border border-amber-500/30
- Spoiled/Unsafe → rose: bg-rose-500/20 text-rose-400 border border-rose-500/30
- Claimed/Matched → cyan: bg-cyan-500/20 text-cyan-400 border border-cyan-500/30
- Pending → slate: bg-slate-500/20 text-slate-400 border border-slate-500/30
- All: rounded-full, text-xs font-semibold uppercase px-3 py-1

DONOR DASHBOARD SPECS:
- Layout: Sidebar (fixed left 240px) + main content area (ml-60)
- Background: #0a0f1e
- Top stat cards (4 across): Total Donations, Pending, Matched Today, Avg Freshness Score
    Each card: glassmorphism panel, colored left-border accent, icon left, large white number, muted label
    Animate numbers from 0 on mount
- Recent Donations table below stats:
    Dark rows (#1a2235), hover highlight (#1e2d40)
    Columns: Food/Drug Name | Type (Food/Medicine badge) | Status (StatusBadge) | Freshness/Viability | Date | Actions
    Empty state: centered icon + "No donations yet. Start by donating food or medicine."
- Right sidebar panel (if screen is wide enough, or as a card below on smaller screens):
    "Quick Donate" section with two large gradient buttons stacked:
    "🥗 Donate Food" (emerald gradient) → /donate-food
    "💊 Donate Medicine" (cyan gradient) → /donate-medicine [disabled with tooltip if !user.can_donate_medicine]
- Data: fetch GET /api/donations/list/ with credentials:'include'
- Use import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
- Props: { user }
```

---

## Message 3 — After Message 2 is complete

```
Now generate these 2 files:

1. src/pages/FoodDonateForm.jsx
2. src/pages/MedicineDonateForm.jsx

FOOD DONATE FORM SPECS:
- Layout: with Sidebar + centered form card (max-width 720px)
- Background: #0a0f1e, form card: glassmorphism
- Top: photo upload zone — dashed cyan border, camera emoji, "Upload photo for AI auto-fill (optional)"
  On file select: POST /api/genai/vision/food/ with FormData, credentials:'include',
  on success auto-populate matching form fields
- Section header style: small uppercase muted label + bold white title, with left emerald border accent
- Sections and fields:
  BASIC DETAILS: Food Name (text), Food Type (dropdown: Rice/Curry/Bread/Vegetables/Fruits/Other),
                 Quantity in kg (number), Pickup Address (textarea)
  STORAGE CONDITIONS: Storage Time in hours (range slider 0-72, shows value), 
                      Time Since Cooking in hours (range slider 0-48, shows value),
                      Storage Condition (dropdown: Refrigerated/Room Temp/Frozen),
                      Container Type (dropdown: Sealed/Open/Covered)
  SENSORY DETAILS: Moisture Type (dropdown: Dry/Moist/Very Moist),
                   Cooking Method (dropdown: Boiled/Fried/Raw/Baked/Other),
                   Texture (dropdown: Firm/Soft/Mushy),
                   Smell (dropdown: Normal/Slightly Off/Off)
- Submit button: full-width emerald gradient "Submit Food Donation →", spinner on loading
- On success: show toast + navigate to /
- POST to /api/donations/create/ with JSON, credentials:'include', X-CSRFToken header
- Inline validation: rose-500 error messages below each invalid field

MEDICINE DONATE FORM SPECS:
- Same layout but cyan accents instead of emerald
- Top: photo upload zone — dashed cyan border, "📷 Scan Medicine Box — AI will extract
  Drug Name, Expiry Date, and Batch Number automatically"
  On file select: POST /api/genai/vision/medicine/ with FormData, credentials:'include',
  auto-populate Drug Name, Batch Number, Expiry Date on success
- Sections and fields:
  DRUG DETAILS: Drug Name (text, required), Batch Number (text, required),
                Expiry Date (date picker, required), Medicine Category (dropdown:
                antibiotic/vaccine/insulin/analgesic/antihypertensive/antidiabetic/vitamin/antacid),
                Quantity in units (number) — show category minimum hint below field after category selected
  STORAGE & COLD CHAIN: Refrigeration Required (toggle switch),
                         Cold Chain Maintained (toggle switch with warning text below:
                         "Self-reported. AidFlow's viability model will cross-check this.")
  CONDITION & REASON: Packaging Condition (3 radio card buttons side-by-side: ✅ Intact / ⚠️ Minor Damage / ❌ Major Damage)
                      Donation Reason (4 radio card buttons: Near Expiry / Surplus Stock / Emergency Clearance / Other)
  ORGANISATION: Organisation Name (text, auto-filled from user.organisation_name),
                Contact Person (text, auto-filled from user.username)
- Submit: full-width cyan gradient "Submit Medicine Donation →", spinner on loading
- On success: toast + navigate to /
- POST to /api/donations/create/ with goods_type:'medicine' in JSON body

For both forms, use import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
```

---

## Message 4 — After Message 3 is complete

```
Now generate these 2 files:

1. src/pages/NGODashboard.jsx
2. src/pages/AgentDashboard.jsx

NGO DASHBOARD SPECS:
- Layout: Sidebar (with ngo-specific nav: Available Donations / My Claims / Map View) + main area
- Available Donations: card grid (2 columns on large, 1 on small)
  Each donation card (glassmorphism):
    - Top row: Domain badge ("🥗 Food" emerald OR "💊 Medicine" cyan) + StatusBadge top-right
    - Drug/Food name (large white text), Quantity below
    - Distance in km (muted text with map pin icon)
    - If controlled_substance === true: rose banner "⚠ Controlled Substance" across the card
    - SHAP explanation sentence in muted italic text (from API field shap_explanation or similar)
    - "Claim Donation" button: full-width, emerald gradient for food / cyan for medicine
      On click: PATCH /api/donations/update/<id>/ with {status:'claimed'}, credentials:'include'
- Filter tabs above grid: All | Food | Medicine — filter cards client-side
- Right sidebar widget: "My Capacity" — current capacity number, input to update, "Update" button
  PATCH /api/users/profile/update/ with {current_food_capacity_kg or current_medicine_capacity_units}
  Shows last-updated timestamp
- Data: fetch GET /api/donations/list/ credentials:'include'
- Props: { user }

AGENT PIPELINE DASHBOARD SPECS:
- Layout: Sidebar + main area, background #0a0f1e
- Top row: 3 stat cards — Pipeline Status (Running/Idle badge), Matched NGOs Count, Escalation Count
  Plus "● Live" pulsing emerald dot badge top-right
- If latest run has controlled_substance === true: sticky rose banner at top
  "⚠ Controlled Substance Detected — Verify NGO licensing before dispatch"
- Main content: vertical timeline
  Each node in the timeline:
    Left: colored circle icon (emerald=success, amber=pending, rose=failed) + vertical connector line
    Right: card with agent name (bold), timestamp (muted), status
    Expandable: click card to toggle open — shows decision_trail key-value pairs in a dark code-style box
  Pipeline steps in order: Intake Agent → Food/Medicine Verification Agent → Matching Agent → Logistics Agent
  Staggered mount animation: each node fades in 100ms after the previous one
- Polls GET /api/donations/agent-runs/latest/ every 5 seconds (credentials:'include')
  On mount, fetch immediately, then setInterval
  Clear interval on unmount
- Empty state: centered shield icon + "No agent runs yet. Submit a donation to start the pipeline."
- Use import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
```

---

## Message 5 — After Message 4 is complete

```
Now generate these 2 final files:

1. src/pages/MapView.jsx
2. src/App.jsx

MAP VIEW SPECS:
- Full viewport Leaflet map (react-leaflet), height calc(100vh - 64px) to account for nav
- Dark tile layer: use CartoDB Dark Matter tiles
  URL: https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png
- Donor markers: custom icons — emerald circle for food donations, cyan circle for medicine
- NGO markers: emerald for food-only NGOs, cyan for medicine-only, purple for both
- Active donation: dashed polyline from donor location to matched NGO location (animated via CSS)
- Popups on marker click:
  Donation popup: food/medicine name, freshness/viability badge, quantity, donor name
  NGO popup: organisation name, capacity remaining, accepts (food/medicine/both)
- Legend card: bottom-left, glassmorphism, shows color → type mapping
- Data: fetch GET /api/donations/list/ for donation markers
  Donor/NGO coords come from donation.lat, donation.lng and matched NGO's lat/lng
- Default center: [20.5937, 78.9629] (India center), zoom 5
- Import leaflet CSS in the component: import 'leaflet/dist/leaflet.css'

APP.JSX SPECS:
- React Router v6 BrowserRouter
- On mount: fetch GET /api/me/ with credentials:'include' to check session
  If 200: set user state (add user.can_donate_medicine = ['pharmacy','clinic_hospital','organization'].includes(user.donor_type))
  If 401/error: set user = null
  Show full-screen spinner during this check (before routes render)
- Route structure:
  Public routes (redirect to dashboard if already logged in):
    /landing → LandingPage
    /auth → AuthPage
  Protected routes (redirect to /landing if not logged in):
    / → DonorDashboard (donor only)
    /donate-food → FoodDonateForm
    /donate-medicine → MedicineDonateForm
    /ngo → NGODashboard (ngo only)
    /agent → AgentDashboard (both roles)
    /map → MapView (both roles)
    * → Navigate to / or /ngo based on role
- handleLogout: fetch GET /api/users/logout/ credentials:'include' then setUser(null) navigate to /landing
- Pass user and onLogout as props down to pages that need them
- Default route (/) navigates to /landing if not authenticated
- Import Inter from Google Fonts in index.html or via @import in index.css

All API calls across all files use:
  const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
  credentials: 'include'
  X-CSRFToken: getCookie('csrftoken') on mutating requests

getCookie helper (include in any file that needs it):
  function getCookie(name) {
    let v = null;
    if (document.cookie && document.cookie !== '') {
      document.cookie.split(';').forEach(c => {
        c = c.trim();
        if (c.substring(0, name.length + 1) === (name + '='))
          v = decodeURIComponent(c.substring(name.length + 1));
      });
    }
    return v;
  }
```

---

## After all 5 messages — final integration step

Once you have all files from Claude, do the following before running:

1. Replace `frontend/src/App.jsx` with Claude's version
2. Replace/create each page file in `frontend/src/pages/`
3. Replace/create each component file in `frontend/src/components/`
4. Verify `frontend/public/_redirects` exists with content: `/*    /index.html    200`
5. Verify `frontend/.env` has: `VITE_API_BASE_URL=http://localhost:8000`
6. Run: `npm install` (in the frontend directory) then `npm run dev`

---

## Known API endpoints Claude should use

| Method | URL | Purpose |
|---|---|---|
| GET | `/api/me/` | Get current logged-in user |
| POST | `/login/` | Django session login (x-www-form-urlencoded) |
| GET | `/logout/` | Django session logout |
| POST | `/api/users/api/register/` | Create account |
| GET | `/api/donations/list/` | All donations (role-filtered by Django) |
| POST | `/api/donations/create/` | Submit new donation |
| PATCH | `/api/donations/update/<id>/` | Claim a donation (NGO) |
| GET | `/api/donations/agent-runs/latest/` | Latest agent pipeline run |
| POST | `/api/genai/vision/food/` | OCR food photo |
| POST | `/api/genai/vision/medicine/` | OCR medicine box photo |
| PATCH | `/api/users/profile/update/` | Update NGO capacity |