import React, { useState, useEffect } from 'react';
import axios from 'axios';

import API_BASE from '../config';
const API_URL = `${API_BASE}/api/goals`;

export default function MainTab() {
  const [activeSection, setActiveSection] = useState('today');
  const [annualGoals, setAnnualGoals] = useState([]);
  const [dailyTasks, setDailyTasks] = useState(null);
  const [loading, setLoading] = useState(false);

  // Form states
  const [goalForm, setGoalForm] = useState({
    goal_name: '',
    description: '',
    target_metric: '',
    target_value: 0,
    current_progress: 0,
    target_date: '',
    quarterly_milestones: [],
    why_it_matters: ''
  });

  const [taskForm, setTaskForm] = useState({
    date: new Date().toISOString().split('T')[0],
    task_text: '',
    category: 'main',
    time_estimate_minutes: 30,
    priority: 3,
    completed: false,
    actual_time_spent: 0
  });

  useEffect(() => {
    fetchGoalsData();
  }, []);

  const fetchGoalsData = async () => {
    setLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const [goalsRes, tasksRes] = await Promise.all([
        axios.get(`${API_URL}/annual`),
        axios.get(`${API_URL}/daily-plan?date=${today}`)
      ]);
      setAnnualGoals(goalsRes.data.annual_goals || []);
      setDailyTasks(tasksRes.data);
    } catch (error) {
      console.error('Error fetching goals data:', error);
    }
    setLoading(false);
  };

  const handleAddGoal = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/annual`, goalForm);
      alert('Annual goal added!');
      setGoalForm({
        goal_name: '',
        description: '',
        target_metric: '',
        target_value: 0,
        current_progress: 0,
        target_date: '',
        quarterly_milestones: [],
        why_it_matters: ''
      });
      fetchGoalsData();
    } catch (error) {
      console.error('Error adding goal:', error);
      alert('Error adding goal');
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/daily-plan/task`, taskForm);
      alert('Task added!');
      setTaskForm({
        date: new Date().toISOString().split('T')[0],
        task_text: '',
        category: 'main',
        time_estimate_minutes: 30,
        priority: 3,
        completed: false,
        actual_time_spent: 0
      });
      fetchGoalsData();
    } catch (error) {
      console.error('Error adding task:', error);
      alert('Error adding task');
    }
  };

  return (
    <div className="pb-32">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Main</h1>
        <p className="text-gray-400">Goals & daily plan</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-white border-opacity-10">
        {['today', 'goals', 'planning'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveSection(tab)}
            className={`px-4 py-3 text-sm font-medium transition-colors ${
              activeSection === tab
                ? 'text-yellow-400 border-b-2 border-yellow-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab === 'today' && "Today's Plan"}
            {tab === 'goals' && 'Annual Goals'}
            {tab === 'planning' && 'Planning'}
          </button>
        ))}
      </div>

      {/* Today's Overview */}
      {activeSection === 'today' && dailyTasks && (
        <div className="space-y-6">
          {/* Completion Summary */}
          <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-gray-400 text-sm mb-2">Today's Progress</div>
                <div className="text-4xl font-bold text-yellow-400">{dailyTasks.completion_rate.toFixed(0)}%</div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-white">{dailyTasks.completed}/{dailyTasks.total}</div>
                <div className="text-gray-400 text-sm">tasks complete</div>
              </div>
            </div>
            
            {/* Progress Ring */}
            <div className="w-full bg-white bg-opacity-10 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-yellow-500 to-yellow-400 h-full transition-all duration-500"
                style={{ width: `${dailyTasks.completion_rate}%` }}
              />
            </div>
          </div>

          {/* Tasks List */}
          {dailyTasks.tasks.length > 0 && (
            <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6">
              <h3 className="text-lg font-bold text-white mb-4">Today's Tasks</h3>
              <div className="space-y-2">
                {dailyTasks.tasks.map((task, idx) => (
                  <TaskRow key={idx} task={task} index={idx} onUpdate={fetchGoalsData} />
                ))}
              </div>
            </div>
          )}

          {/* Quick Add */}
          <button
            onClick={() => setActiveSection('planning')}
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 rounded-lg transition-colors"
          >
            + Add Task
          </button>
        </div>
      )}

      {/* Annual Goals Section */}
      {activeSection === 'goals' && (
        <div className="space-y-6">
          <form onSubmit={handleAddGoal} className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-bold text-white">Set Annual Goal</h2>
            
            <div>
              <label className="block text-sm text-gray-300 mb-2">Goal Name</label>
              <input
                type="text"
                value={goalForm.goal_name}
                onChange={(e) => setGoalForm({...goalForm, goal_name: e.target.value})}
                className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                placeholder="e.g., Lose 10kg, Save $5K, Learn Spanish"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Description</label>
              <textarea
                value={goalForm.description}
                onChange={(e) => setGoalForm({...goalForm, description: e.target.value})}
                className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                rows="2"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Target Metric</label>
                <input
                  type="text"
                  value={goalForm.target_metric}
                  onChange={(e) => setGoalForm({...goalForm, target_metric: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                  placeholder="kg, $, hours, etc."
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Target Value</label>
                <input
                  type="number"
                  value={goalForm.target_value}
                  onChange={(e) => setGoalForm({...goalForm, target_value: parseFloat(e.target.value)})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Target Date</label>
              <input
                type="date"
                value={goalForm.target_date}
                onChange={(e) => setGoalForm({...goalForm, target_date: e.target.value})}
                className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Why It Matters</label>
              <textarea
                value={goalForm.why_it_matters}
                onChange={(e) => setGoalForm({...goalForm, why_it_matters: e.target.value})}
                className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                rows="2"
                placeholder="How does this connect to your identity and future self?"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 rounded transition-colors"
            >
              Set Annual Goal
            </button>
          </form>

          {/* Goals List */}
          {annualGoals.length > 0 && (
            <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6">
              <h3 className="text-lg font-bold text-white mb-4">Your Annual Goals ({annualGoals.length})</h3>
              <div className="space-y-6">
                {annualGoals.map((goal, idx) => (
                  <GoalCard key={idx} goal={goal} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Planning Section */}
      {activeSection === 'planning' && (
        <div className="space-y-6">
          <form onSubmit={handleAddTask} className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-bold text-white">Add Daily Task</h2>
            
            <div>
              <label className="block text-sm text-gray-300 mb-2">Task</label>
              <input
                type="text"
                value={taskForm.task_text}
                onChange={(e) => setTaskForm({...taskForm, task_text: e.target.value})}
                className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                placeholder="What do you need to do?"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Category</label>
                <select
                  value={taskForm.category}
                  onChange={(e) => setTaskForm({...taskForm, category: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                >
                  <option>fitness</option>
                  <option>finance</option>
                  <option>main</option>
                  <option>nova-aligned</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Priority (1-5)</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={taskForm.priority}
                  onChange={(e) => setTaskForm({...taskForm, priority: parseInt(e.target.value)})}
                  className="w-full"
                />
                <div className="text-center text-sm text-gray-300 mt-1">{taskForm.priority === 1 ? 'Critical' : taskForm.priority === 5 ? 'Low' : 'Medium'}</div>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Time Estimate (minutes)</label>
              <input
                type="number"
                value={taskForm.time_estimate_minutes}
                onChange={(e) => setTaskForm({...taskForm, time_estimate_minutes: parseInt(e.target.value)})}
                className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 rounded transition-colors"
            >
              Add Task
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function TaskRow({ task, index, onUpdate }) {
  const handleToggleTask = async () => {
    try {
      const updatedTask = {...task, completed: !task.completed};
      await axios.put(`${API_URL}/daily-plan/task/${index}`, updatedTask);
      onUpdate();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const priorityColors = {
    1: 'border-red-500',
    2: 'border-orange-500',
    3: 'border-yellow-500',
    4: 'border-green-500',
    5: 'border-blue-500'
  };

  const categoryIcons = {
    fitness: '💪',
    finance: '💰',
    main: '🎯',
    'nova-aligned': '✨'
  };

  return (
    <div 
      onClick={handleToggleTask}
      className={`flex items-center gap-3 py-3 px-4 rounded-lg cursor-pointer transition-all border-l-4 ${
        task.completed 
          ? 'bg-white bg-opacity-5 opacity-60' 
          : 'bg-white bg-opacity-8 hover:bg-opacity-12'
      } ${priorityColors[task.priority]}`}
    >
      <input
        type="checkbox"
        checked={task.completed}
        onChange={handleToggleTask}
        className="w-4 h-4 cursor-pointer"
      />
      <span className="text-lg">{categoryIcons[task.category]}</span>
      <div className="flex-1">
        <div className={`${task.completed ? 'line-through text-gray-500' : 'text-white'}`}>
          {task.task_text}
        </div>
        <div className="text-xs text-gray-500">{task.time_estimate_minutes}min</div>
      </div>
    </div>
  );
}

function GoalCard({ goal }) {
  const progressPercent = (goal.current_progress / goal.target_value) * 100;
  const daysLeft = Math.ceil((new Date(goal.target_date) - new Date()) / (1000 * 60 * 60 * 24));

  return (
    <div className="border border-white border-opacity-10 rounded-lg p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h4 className="text-white font-bold">{goal.goal_name}</h4>
          <p className="text-sm text-gray-400">{goal.description}</p>
        </div>
        <div className="text-right">
          <div className="text-yellow-400 font-bold text-lg">{goal.current_progress}/{goal.target_value}</div>
          <div className="text-xs text-gray-500">{goal.target_metric}</div>
        </div>
      </div>

      <div className="mb-3">
        <div className="w-full bg-white bg-opacity-10 rounded-full h-2 overflow-hidden">
          <div 
            className="bg-yellow-500 h-full transition-all"
            style={{ width: `${Math.min(progressPercent, 100)}%` }}
          />
        </div>
        <div className="text-xs text-gray-400 mt-1">{progressPercent.toFixed(0)}% complete</div>
      </div>

      <div className="text-xs text-gray-500">
        Target: {goal.target_date} ({daysLeft} days left)
      </div>
    </div>
  );
}
