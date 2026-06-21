# LifeOS

Your personal operating system. Fitness. Finance. Goals. Nova AI Mentor.

---

## DEPLOYMENT STEPS

Follow these in order. Takes about 20 minutes total.

---

### STEP 1 — Fork This Repo

Click the **Fork** button at the top right of this GitHub page.
Name it whatever you want (e.g. `lifeos`).

---

### STEP 2 — Set Up Supabase (Database)

1. Go to [supabase.com](https://supabase.com) and sign up with GitHub
2. Click **New Project** — name it `lifeos`, pick a region, set a password
3. Wait for it to spin up (1-2 min)
4. Go to **SQL Editor** → **New Query**
5. Open the file `sql/schema.sql` from this repo
6. Copy the entire contents and paste into the SQL editor
7. Click **Run**
8. You should see: `Success. No rows returned`
9. Go to **Project Settings → API**
10. Copy your **Project URL** and **anon public key** — you'll need these soon

---

### STEP 3 — Deploy Backend to Railway

1. Go to [railway.app](https://railway.app) and sign up with GitHub
2. Click **New Project → Deploy from GitHub repo**
3. Select your forked repo
4. Railway will detect the `backend/` folder automatically
5. Click **Add Variables** and add these 3 environment variables:

```
SUPABASE_URL        = https://your-project-id.supabase.co
SUPABASE_ANON_KEY   = your-anon-key-here
ANTHROPIC_API_KEY   = sk-ant-your-key-here
```

6. Click **Deploy**
7. Once deployed, click **Settings → Domains → Generate Domain**
8. Copy your Railway URL — looks like: `https://lifeos-backend.up.railway.app`

---

### STEP 4 — Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) and sign up with GitHub
2. Click **Add New Project**
3. Import your forked repo
4. Set **Root Directory** to `frontend`
5. Click **Environment Variables** and add:

```
VITE_API_URL = https://your-railway-url.up.railway.app
```

6. Click **Deploy**
7. Once done, Vercel gives you a URL like: `https://lifeos.vercel.app`

---

### STEP 5 — Add to Phone (Optional)

1. Open your Vercel URL on your phone browser (Safari on iPhone, Chrome on Android)
2. Tap the **Share** button
3. Tap **Add to Home Screen**
4. Name it **LifeOS**
5. Done — it works like a native app

---

## LOCAL DEVELOPMENT

If you want to run it locally:

**Backend:**
```bash
cd backend
cp .env.example .env
# Fill in your values in .env
pip install -r requirements.txt
python main.py
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:5173

---

## WHAT EACH FOLDER CONTAINS

```
lifeos/
├── backend/          FastAPI server (deploys to Railway)
│   ├── main.py       All API endpoints
│   ├── requirements.txt
│   ├── Procfile      Railway start command
│   └── .env.example  Environment variable template
├── frontend/         React app (deploys to Vercel)
│   ├── src/
│   │   ├── App.jsx
│   │   ├── config.js   API URL config
│   │   └── components/
│   │       ├── FitnessTab.jsx
│   │       ├── FinanceTab.jsx
│   │       ├── MainTab.jsx
│   │       └── NovaTab.jsx
└── sql/
    └── schema.sql    Run this in Supabase SQL Editor
```

---

## ENVIRONMENT VARIABLES

| Variable | Where to get it | Where to add it |
|---|---|---|
| `SUPABASE_URL` | Supabase → Project Settings → API | Railway |
| `SUPABASE_ANON_KEY` | Supabase → Project Settings → API | Railway |
| `ANTHROPIC_API_KEY` | console.anthropic.com | Railway |
| `VITE_API_URL` | Your Railway deployed URL | Vercel |

---

## FIRST TIME SETUP (after deployment)

1. Open your Vercel URL
2. Click **Nova** tab → **Your Identity**
3. Add your future self's emotions, thoughts, actions, beliefs
4. Click **Save Identity Profile**
5. Start logging data across all 4 pillars

---

## THE 4 PILLARS

**Fitness** — Log workouts, meals (macros), vitals (steps/water/sleep), progress photos

**Finance** — Track leads, outreach, KPIs, net worth, spending by category

**Main** — Set annual goals, create daily tasks, log standups

**Nova** — AI mentor trained on your future identity. Chat, daily briefings, weekly reports
