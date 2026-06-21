"""
LifeOS Backend - FastAPI + Supabase
All data stored in Supabase cloud database
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime, timedelta
import os
import httpx
import anthropic
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="LifeOS API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Supabase config
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_ANON_KEY")
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")

claude_client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)


# ============================================================
# SUPABASE HELPER
# ============================================================

async def sb_get(table: str, filters: dict = None):
    url = f"{SUPABASE_URL}/rest/v1/{table}?select=*"
    if filters:
        for k, v in filters.items():
            url += f"&{k}=eq.{v}"
    url += "&order=created_at.desc"
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}"
    }
    async with httpx.AsyncClient() as client:
        r = await client.get(url, headers=headers)
        return r.json()

async def sb_post(table: str, data: dict):
    url = f"{SUPABASE_URL}/rest/v1/{table}"
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }
    async with httpx.AsyncClient() as client:
        r = await client.post(url, json=data, headers=headers)
        return r.json()

async def sb_patch(table: str, row_id: int, data: dict):
    url = f"{SUPABASE_URL}/rest/v1/{table}?id=eq.{row_id}"
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }
    async with httpx.AsyncClient() as client:
        r = await client.patch(url, json=data, headers=headers)
        return r.json()

async def sb_delete(table: str, row_id: int):
    url = f"{SUPABASE_URL}/rest/v1/{table}?id=eq.{row_id}"
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}"
    }
    async with httpx.AsyncClient() as client:
        r = await client.delete(url, headers=headers)
        return {"deleted": row_id}

async def sb_upsert(table: str, data: dict, on_conflict: str = "id"):
    url = f"{SUPABASE_URL}/rest/v1/{table}"
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": f"resolution=merge-duplicates,return=representation"
    }
    async with httpx.AsyncClient() as client:
        r = await client.post(url, json=data, headers=headers)
        return r.json()

def today():
    return datetime.now().strftime("%Y-%m-%d")


# ============================================================
# PYDANTIC MODELS
# ============================================================

class GymSession(BaseModel):
    date: str
    split_day: str
    exercises: list = []
    duration: int = 45
    intensity: int = 7
    notes: str = ""

class Meal(BaseModel):
    date: str
    time: str = "12:00"
    food_items: list = []
    protein_g: float = 0
    carbs_g: float = 0
    fats_g: float = 0
    calories: float = 0

class Vitals(BaseModel):
    date: str
    steps: int = 0
    water_liters: float = 0
    sleep_hours: float = 0
    sleep_quality: int = 5

class Lead(BaseModel):
    name: str
    company: str = ""
    contact_email: str = ""
    contact_phone: str = ""
    source: str = "cold"
    first_contact_date: str
    stage: str = "lead"
    estimated_value: float = 0
    actual_value: float = 0
    close_date: str = ""
    notes: str = ""

class Outreach(BaseModel):
    prospect_name: str
    message_type: str = "email"
    message_date: str
    message_content: str = ""
    reply_received: bool = False
    reply_date: str = ""
    follow_up_scheduled: str = ""
    follow_up_completed: bool = False

class NetWorth(BaseModel):
    date: str
    bank_balance: float = 0
    investments: float = 0
    property_value: float = 0
    other_assets: float = 0
    debts: float = 0
    loans: float = 0
    credit_card_balance: float = 0

class Spending(BaseModel):
    date: str
    category: str
    amount: float
    description: str = ""

class AnnualGoal(BaseModel):
    goal_name: str
    description: str = ""
    target_metric: str = ""
    target_value: float = 0
    current_progress: float = 0
    target_date: str = ""
    quarterly_milestones: list = []
    why_it_matters: str = ""

class DailyTask(BaseModel):
    date: str
    task_text: str
    category: str = "main"
    time_estimate_minutes: int = 30
    priority: int = 3
    completed: bool = False
    actual_time_spent: int = 0

class Standup(BaseModel):
    date: str
    completed_today: str = ""
    challenging: str = ""
    lessons_learned: str = ""

class IdentityProfile(BaseModel):
    emotions: list = []
    thoughts: list = []
    actions: list = []
    beliefs: list = []
    ideal_decisions: list = []

class ChatMessage(BaseModel):
    message: str


# ============================================================
# FITNESS ENDPOINTS
# ============================================================

@app.post("/api/fitness/gym-sessions")
async def add_gym_session(session: GymSession):
    result = await sb_post("gym_sessions", session.dict())
    return {"status": "success", "data": result}

@app.get("/api/fitness/gym-sessions")
async def get_gym_sessions(date: str = None):
    filters = {"date": date} if date else None
    data = await sb_get("gym_sessions", filters)
    return {"gym_sessions": data}

@app.delete("/api/fitness/gym-sessions/{id}")
async def delete_gym_session(id: int):
    return await sb_delete("gym_sessions", id)

@app.post("/api/fitness/meals")
async def add_meal(meal: Meal):
    result = await sb_post("meals", meal.dict())
    return {"status": "success", "data": result}

@app.get("/api/fitness/nutrition/today")
async def get_today_nutrition():
    data = await sb_get("meals", {"date": today()})
    totals = {
        "protein_g": sum(m.get("protein_g", 0) for m in data),
        "carbs_g": sum(m.get("carbs_g", 0) for m in data),
        "fats_g": sum(m.get("fats_g", 0) for m in data),
        "calories": sum(m.get("calories", 0) for m in data),
    }
    return {"date": today(), "meals": data, "totals": totals}

@app.get("/api/fitness/vitals")
async def get_vitals(date: str = None):
    filters = {"date": date} if date else None
    data = await sb_get("vitals", filters)
    return {"vitals": data}

@app.post("/api/fitness/vitals")
async def upsert_vitals(vitals: Vitals):
    existing = await sb_get("vitals", {"date": vitals.date})
    if existing:
        result = await sb_patch("vitals", existing[0]["id"], vitals.dict())
    else:
        result = await sb_post("vitals", vitals.dict())
    return {"status": "success", "data": result}


# ============================================================
# FINANCE ENDPOINTS
# ============================================================

@app.post("/api/finance/leads")
async def add_lead(lead: Lead):
    result = await sb_post("leads", lead.dict())
    return {"status": "success", "data": result}

@app.get("/api/finance/leads")
async def get_leads(stage: str = None):
    filters = {"stage": stage} if stage else None
    data = await sb_get("leads", filters)
    return {"leads": data}

@app.patch("/api/finance/leads/{id}")
async def update_lead(id: int, lead: Lead):
    result = await sb_patch("leads", id, lead.dict())
    return {"status": "success", "data": result}

@app.delete("/api/finance/leads/{id}")
async def delete_lead(id: int):
    return await sb_delete("leads", id)

@app.post("/api/finance/outreach")
async def add_outreach(msg: Outreach):
    result = await sb_post("outreach", msg.dict())
    return {"status": "success", "data": result}

@app.get("/api/finance/outreach")
async def get_outreach():
    data = await sb_get("outreach")
    return {"outreach": data}

@app.get("/api/finance/kpi-dashboard")
async def get_kpi():
    leads = await sb_get("leads")
    outreach = await sb_get("outreach")
    total = len(leads)
    by_stage = {}
    for s in ["lead","contacted","interested","negotiating","closed","lost"]:
        by_stage[s] = len([l for l in leads if l.get("stage") == s])
    sent = len(outreach)
    replied = len([o for o in outreach if o.get("reply_received")])
    closed = len([l for l in leads if l.get("stage") == "closed"])
    return {
        "total_leads": total,
        "leads_by_stage": by_stage,
        "reply_rate_percent": round((replied/sent*100) if sent else 0, 1),
        "conversion_rate_percent": round((closed/total*100) if total else 0, 1),
        "total_pipeline_value": sum(l.get("estimated_value", 0) for l in leads),
        "closed_value": sum(l.get("actual_value", 0) for l in leads if l.get("stage") == "closed"),
    }

@app.post("/api/finance/net-worth")
async def add_net_worth(entry: NetWorth):
    d = entry.dict()
    result = await sb_post("net_worth_history", d)
    assets = d["bank_balance"] + d["investments"] + d["property_value"] + d["other_assets"]
    liabilities = d["debts"] + d["loans"] + d["credit_card_balance"]
    return {"status": "success", "net_worth": assets - liabilities, "data": result}

@app.get("/api/finance/net-worth")
async def get_net_worth():
    data = await sb_get("net_worth_history")
    if not data:
        return {"net_worth": 0, "total_assets": 0, "total_liabilities": 0, "history": []}
    latest = data[0]
    assets = latest.get("bank_balance",0) + latest.get("investments",0) + latest.get("property_value",0) + latest.get("other_assets",0)
    liabilities = latest.get("debts",0) + latest.get("loans",0) + latest.get("credit_card_balance",0)
    return {"net_worth": assets - liabilities, "total_assets": assets, "total_liabilities": liabilities, "history": data}

@app.post("/api/finance/spending")
async def add_spending(entry: Spending):
    result = await sb_post("spending", entry.dict())
    return {"status": "success", "data": result}

@app.get("/api/finance/spending")
async def get_spending(month: str = None):
    data = await sb_get("spending")
    if month:
        data = [s for s in data if s.get("date","").startswith(month)]
    by_cat = {}
    for e in data:
        cat = e.get("category","Other")
        if cat not in by_cat:
            by_cat[cat] = {"total": 0, "entries": []}
        by_cat[cat]["total"] += e.get("amount", 0)
        by_cat[cat]["entries"].append(e)
    return {"spending": by_cat, "total": sum(e.get("amount",0) for e in data)}


# ============================================================
# GOALS ENDPOINTS
# ============================================================

@app.post("/api/goals/annual")
async def add_annual_goal(goal: AnnualGoal):
    result = await sb_post("annual_goals", goal.dict())
    return {"status": "success", "data": result}

@app.get("/api/goals/annual")
async def get_annual_goals():
    data = await sb_get("annual_goals")
    return {"annual_goals": data}

@app.patch("/api/goals/annual/{id}")
async def update_annual_goal(id: int, goal: AnnualGoal):
    result = await sb_patch("annual_goals", id, goal.dict())
    return {"status": "success", "data": result}

@app.post("/api/goals/tasks")
async def add_task(task: DailyTask):
    result = await sb_post("daily_tasks", task.dict())
    return {"status": "success", "data": result}

@app.get("/api/goals/tasks")
async def get_tasks(date: str = None):
    filters = {"date": date} if date else None
    data = await sb_get("daily_tasks", filters)
    completed = len([t for t in data if t.get("completed")])
    total = len(data)
    return {
        "tasks": data,
        "completed": completed,
        "total": total,
        "completion_rate": round((completed/total*100) if total else 0, 1)
    }

@app.patch("/api/goals/tasks/{id}")
async def update_task(id: int, task: DailyTask):
    result = await sb_patch("daily_tasks", id, task.dict())
    return {"status": "success", "data": result}

@app.delete("/api/goals/tasks/{id}")
async def delete_task(id: int):
    return await sb_delete("daily_tasks", id)

@app.post("/api/goals/standup")
async def add_standup(standup: Standup):
    result = await sb_post("standups", standup.dict())
    return {"status": "success", "data": result}


# ============================================================
# NOVA ENDPOINTS
# ============================================================

@app.get("/api/nova/identity")
async def get_identity():
    data = await sb_get("identity_profile")
    return {"identity": data[0] if data else {}}

@app.post("/api/nova/identity")
async def save_identity(profile: IdentityProfile):
    existing = await sb_get("identity_profile")
    if existing:
        result = await sb_patch("identity_profile", existing[0]["id"], {
            **profile.dict(),
            "updated_at": datetime.now().isoformat()
        })
    else:
        result = await sb_post("identity_profile", {
            **profile.dict(),
            "updated_at": datetime.now().isoformat()
        })
    return {"status": "success", "data": result}

@app.post("/api/nova/chat")
async def nova_chat(msg: ChatMessage):
    identity_data = await sb_get("identity_profile")
    identity = identity_data[0] if identity_data else {}

    system_prompt = f"""You are Nova, a personal AI mentor for LifeOS.
You speak from the perspective of this person's future desired self.

Their future identity:
- Emotions they want to feel: {', '.join(identity.get('emotions', []))}
- Thoughts they want to think: {', '.join(identity.get('thoughts', []))}
- Actions they want to take: {', '.join(identity.get('actions', []))}
- Beliefs they hold: {', '.join(identity.get('beliefs', []))}
- Ideal decisions they make: {', '.join(identity.get('ideal_decisions', []))}

Be direct, honest, supportive and actionable. Keep responses concise."""

    response = claude_client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=500,
        system=system_prompt,
        messages=[{"role": "user", "content": msg.message}]
    )
    reply = response.content[0].text
    await sb_post("chat_history", {
        "user_message": msg.message,
        "nova_response": reply
    })
    return {"response": reply, "timestamp": datetime.now().isoformat()}

@app.post("/api/nova/briefing")
async def nova_briefing():
    yesterday = (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d")
    workouts = await sb_get("gym_sessions", {"date": yesterday})
    tasks_data = await sb_get("daily_tasks", {"date": yesterday})
    vitals_data = await sb_get("vitals", {"date": yesterday})

    completed_tasks = [t for t in tasks_data if t.get("completed")]
    vitals = vitals_data[0] if vitals_data else {}

    prompt = f"""Generate a brief, motivating morning briefing for today based on yesterday's performance:
- Workouts completed: {len(workouts)}
- Tasks completed: {len(completed_tasks)} of {len(tasks_data)}
- Steps: {vitals.get('steps', 'not logged')}
- Water: {vitals.get('water_liters', 'not logged')} L
- Sleep: {vitals.get('sleep_hours', 'not logged')} hours

Keep it to 3-4 sentences. Be direct and energizing."""

    response = claude_client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=300,
        messages=[{"role": "user", "content": prompt}]
    )
    return {"briefing": response.content[0].text, "date": today()}

@app.get("/api/nova/chat-history")
async def get_chat_history():
    data = await sb_get("chat_history")
    return {"history": data}


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/")
async def root():
    return {"status": "LifeOS API running", "version": "1.0.0"}

@app.get("/health")
async def health():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
