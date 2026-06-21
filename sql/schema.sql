-- LifeOS Supabase Schema
-- Run this entire file in Supabase SQL Editor
-- Go to: Supabase Dashboard -> SQL Editor -> New Query -> Paste -> Run

-- FITNESS: Gym Sessions
CREATE TABLE IF NOT EXISTS gym_sessions (
  id SERIAL PRIMARY KEY,
  date TEXT NOT NULL,
  split_day TEXT NOT NULL,
  exercises JSONB DEFAULT '[]',
  duration INTEGER DEFAULT 0,
  intensity INTEGER DEFAULT 5,
  notes TEXT DEFAULT '',
  created_at TIMESTAMP DEFAULT NOW()
);

-- FITNESS: Meals
CREATE TABLE IF NOT EXISTS meals (
  id SERIAL PRIMARY KEY,
  date TEXT NOT NULL,
  time TEXT DEFAULT '12:00',
  food_items JSONB DEFAULT '[]',
  protein_g FLOAT DEFAULT 0,
  carbs_g FLOAT DEFAULT 0,
  fats_g FLOAT DEFAULT 0,
  calories FLOAT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- FITNESS: Vitals
CREATE TABLE IF NOT EXISTS vitals (
  id SERIAL PRIMARY KEY,
  date TEXT UNIQUE NOT NULL,
  steps INTEGER DEFAULT 0,
  water_liters FLOAT DEFAULT 0,
  sleep_hours FLOAT DEFAULT 0,
  sleep_quality INTEGER DEFAULT 5,
  created_at TIMESTAMP DEFAULT NOW()
);

-- FITNESS: Progress Photos
CREATE TABLE IF NOT EXISTS progress_photos (
  id SERIAL PRIMARY KEY,
  date TEXT NOT NULL,
  image_url TEXT NOT NULL,
  notes TEXT DEFAULT '',
  created_at TIMESTAMP DEFAULT NOW()
);

-- FINANCE: Leads
CREATE TABLE IF NOT EXISTS leads (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT DEFAULT '',
  contact_email TEXT DEFAULT '',
  contact_phone TEXT DEFAULT '',
  source TEXT DEFAULT 'cold',
  first_contact_date TEXT NOT NULL,
  stage TEXT DEFAULT 'lead',
  estimated_value FLOAT DEFAULT 0,
  actual_value FLOAT DEFAULT 0,
  close_date TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMP DEFAULT NOW()
);

-- FINANCE: Outreach
CREATE TABLE IF NOT EXISTS outreach (
  id SERIAL PRIMARY KEY,
  prospect_name TEXT NOT NULL,
  message_type TEXT DEFAULT 'email',
  message_date TEXT NOT NULL,
  message_content TEXT DEFAULT '',
  reply_received BOOLEAN DEFAULT FALSE,
  reply_date TEXT DEFAULT '',
  follow_up_scheduled TEXT DEFAULT '',
  follow_up_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- FINANCE: Net Worth History
CREATE TABLE IF NOT EXISTS net_worth_history (
  id SERIAL PRIMARY KEY,
  date TEXT NOT NULL,
  bank_balance FLOAT DEFAULT 0,
  investments FLOAT DEFAULT 0,
  property_value FLOAT DEFAULT 0,
  other_assets FLOAT DEFAULT 0,
  debts FLOAT DEFAULT 0,
  loans FLOAT DEFAULT 0,
  credit_card_balance FLOAT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- FINANCE: Spending
CREATE TABLE IF NOT EXISTS spending (
  id SERIAL PRIMARY KEY,
  date TEXT NOT NULL,
  category TEXT NOT NULL,
  amount FLOAT NOT NULL,
  description TEXT DEFAULT '',
  created_at TIMESTAMP DEFAULT NOW()
);

-- GOALS: Annual Goals
CREATE TABLE IF NOT EXISTS annual_goals (
  id SERIAL PRIMARY KEY,
  goal_name TEXT NOT NULL,
  description TEXT DEFAULT '',
  target_metric TEXT DEFAULT '',
  target_value FLOAT DEFAULT 0,
  current_progress FLOAT DEFAULT 0,
  target_date TEXT DEFAULT '',
  quarterly_milestones JSONB DEFAULT '[]',
  why_it_matters TEXT DEFAULT '',
  created_at TIMESTAMP DEFAULT NOW()
);

-- GOALS: Daily Tasks
CREATE TABLE IF NOT EXISTS daily_tasks (
  id SERIAL PRIMARY KEY,
  date TEXT NOT NULL,
  task_text TEXT NOT NULL,
  category TEXT DEFAULT 'main',
  time_estimate_minutes INTEGER DEFAULT 30,
  priority INTEGER DEFAULT 3,
  completed BOOLEAN DEFAULT FALSE,
  actual_time_spent INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- GOALS: Standups
CREATE TABLE IF NOT EXISTS standups (
  id SERIAL PRIMARY KEY,
  date TEXT NOT NULL,
  completed_today TEXT DEFAULT '',
  challenging TEXT DEFAULT '',
  lessons_learned TEXT DEFAULT '',
  created_at TIMESTAMP DEFAULT NOW()
);

-- NOVA: Identity Profile (single row)
CREATE TABLE IF NOT EXISTS identity_profile (
  id SERIAL PRIMARY KEY,
  emotions JSONB DEFAULT '[]',
  thoughts JSONB DEFAULT '[]',
  actions JSONB DEFAULT '[]',
  beliefs JSONB DEFAULT '[]',
  ideal_decisions JSONB DEFAULT '[]',
  updated_at TIMESTAMP DEFAULT NOW()
);

-- NOVA: Chat History
CREATE TABLE IF NOT EXISTS chat_history (
  id SERIAL PRIMARY KEY,
  user_message TEXT NOT NULL,
  nova_response TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row Level Security (open access for personal use)
ALTER TABLE gym_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE vitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach ENABLE ROW LEVEL SECURITY;
ALTER TABLE net_worth_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE spending ENABLE ROW LEVEL SECURITY;
ALTER TABLE annual_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE standups ENABLE ROW LEVEL SECURITY;
ALTER TABLE identity_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;

-- Allow all operations (personal app, no auth needed)
CREATE POLICY "Allow all" ON gym_sessions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON meals FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON vitals FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON progress_photos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON leads FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON outreach FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON net_worth_history FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON spending FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON annual_goals FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON daily_tasks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON standups FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON identity_profile FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON chat_history FOR ALL USING (true) WITH CHECK (true);
