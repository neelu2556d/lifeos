# LifeOS — Project Brain

## WHAT THIS IS
Personal operating system with 4 pillars: Fitness, Finance, Main (Goals), Nova (AI Mentor).
Nova is trained on the user's future desired identity and responds as their future self.

## STACK
- Frontend: React 18 + Vite + Tailwind CSS → deployed on Vercel
- Backend: Python + FastAPI → deployed on Railway
- Database: Supabase (PostgreSQL)
- AI: Claude Sonnet via Anthropic API

## URLS
- Frontend (Vercel): set in VITE_API_URL env var
- Backend (Railway): set as VITE_API_URL in Vercel
- Database (Supabase): set as SUPABASE_URL + SUPABASE_ANON_KEY in Railway

## COLORS
- Background: #050506
- Fitness: Red #DC2626
- Finance: Teal #00D084
- Main: Gold #FBBF24
- Nova: Blue #3B82F6
- Text: #FAFAFA

## DATABASE TABLES
- gym_sessions, meals, vitals, progress_photos (Fitness)
- leads, outreach, net_worth_history, spending (Finance)
- annual_goals, daily_tasks, standups (Goals)
- identity_profile, chat_history (Nova)

## API ROUTES
FITNESS:   /api/fitness/gym-sessions, /api/fitness/meals, /api/fitness/vitals, /api/fitness/nutrition/today
FINANCE:   /api/finance/leads, /api/finance/outreach, /api/finance/kpi-dashboard, /api/finance/net-worth, /api/finance/spending
GOALS:     /api/goals/annual, /api/goals/tasks, /api/goals/standup
NOVA:      /api/nova/identity, /api/nova/chat, /api/nova/briefing, /api/nova/chat-history

## ENVIRONMENT VARIABLES NEEDED
Railway (backend):
  SUPABASE_URL
  SUPABASE_ANON_KEY
  ANTHROPIC_API_KEY

Vercel (frontend):
  VITE_API_URL  (your Railway URL)

## HOW TO ADD A FEATURE
1. Add table to sql/schema.sql and run in Supabase
2. Add endpoint in backend/main.py
3. Update relevant component in frontend/src/components/
4. Push to GitHub → auto-deploys

## HOW TO FIX A BUG
1. Check Railway logs (backend errors)
2. Check browser console F12 (frontend errors)
3. Check Supabase table data (data issues)
4. Fix and push to GitHub
