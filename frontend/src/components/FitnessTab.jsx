import React, { useState, useEffect } from 'react';
import axios from 'axios';

import API_BASE from '../config';
const API_URL = `${API_BASE}/api/fitness`;

export default function FitnessTab() {
  const [activeSection, setActiveSection] = useState('today');
  const [todayNutrition, setTodayNutrition] = useState(null);
  const [todayVitals, setTodayVitals] = useState(null);
  const [gymSessions, setGymSessions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form states
  const [workoutForm, setWorkoutForm] = useState({
    date: new Date().toISOString().split('T')[0],
    split_day: 'Chest & Shoulders',
    exercises: [],
    duration: 45,
    intensity: 7,
    notes: ''
  });

  const [mealForm, setMealForm] = useState({
    date: new Date().toISOString().split('T')[0],
    time: '12:00',
    food_items: [],
    protein_g: 0,
    carbs_g: 0,
    fats_g: 0,
    calories: 0
  });

  const [vitalsForm, setVitalsForm] = useState({
    date: new Date().toISOString().split('T')[0],
    steps: 0,
    water_liters: 0,
    sleep_hours: 0,
    sleep_quality: 5
  });

  useEffect(() => {
    fetchTodayData();
  }, []);

  const fetchTodayData = async () => {
    setLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const [nutrition, vitals, sessions] = await Promise.all([
        axios.get(`${API_URL}/nutrition/today`),
        axios.get(`${API_URL}/vitals?date=${today}`),
        axios.get(`${API_URL}/gym-sessions?date=${today}`)
      ]);
      setTodayNutrition(nutrition.data);
      setTodayVitals(vitals.data.vitals?.[0] || null);
      setGymSessions(sessions.data.gym_sessions || []);
    } catch (error) {
      console.error('Error fetching fitness data:', error);
    }
    setLoading(false);
  };

  const handleAddWorkout = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/gym-sessions`, workoutForm);
      alert('Workout added!');
      setWorkoutForm({
        date: new Date().toISOString().split('T')[0],
        split_day: 'Chest & Shoulders',
        exercises: [],
        duration: 45,
        intensity: 7,
        notes: ''
      });
      fetchTodayData();
    } catch (error) {
      console.error('Error adding workout:', error);
      alert('Error adding workout');
    }
  };

  const handleAddMeal = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/nutrition/log-meal`, mealForm);
      alert('Meal logged!');
      setMealForm({
        date: new Date().toISOString().split('T')[0],
        time: '12:00',
        food_items: [],
        protein_g: 0,
        carbs_g: 0,
        fats_g: 0,
        calories: 0
      });
      fetchTodayData();
    } catch (error) {
      console.error('Error logging meal:', error);
      alert('Error logging meal');
    }
  };

  const handleUpdateVitals = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/vitals`, vitalsForm);
      alert('Vitals updated!');
      fetchTodayData();
    } catch (error) {
      console.error('Error updating vitals:', error);
      alert('Error updating vitals');
    }
  };

  return (
    <div className="pb-32">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Fitness</h1>
        <p className="text-gray-400">Workouts, nutrition & vitals</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-white border-opacity-10">
        {['today', 'workouts', 'nutrition', 'vitals'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveSection(tab)}
            className={`px-4 py-3 text-sm font-medium transition-colors ${
              activeSection === tab
                ? 'text-red-400 border-b-2 border-red-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Today's Overview */}
      {activeSection === 'today' && (
        <div className="space-y-6">
          <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6">
            <h2 className="text-xl font-bold text-white mb-6">Today's Scorecard</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <ScoreCard 
                label="Calories" 
                value={todayNutrition?.totals?.calories?.toFixed(0) || '0'}
                unit="kcal"
                color="red"
              />
              <ScoreCard 
                label="Protein" 
                value={todayNutrition?.totals?.protein_g?.toFixed(0) || '0'}
                unit="g"
                color="red"
              />
              <ScoreCard 
                label="Water" 
                value={todayVitals?.water_liters || '0'}
                unit="L"
                color="blue"
              />
              <ScoreCard 
                label="Steps" 
                value={todayVitals?.steps || '0'}
                unit="steps"
                color="green"
              />
            </div>
          </div>

          {/* Quick Add Buttons */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <QuickButton icon="🏋️" label="Log Workout" onClick={() => setActiveSection('workouts')} />
            <QuickButton icon="🍗" label="Log Meal" onClick={() => setActiveSection('nutrition')} />
            <QuickButton icon="💧" label="Update Vitals" onClick={() => setActiveSection('vitals')} />
          </div>
        </div>
      )}

      {/* Workouts Section */}
      {activeSection === 'workouts' && (
        <div className="space-y-6">
          <form onSubmit={handleAddWorkout} className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-bold text-white">Log Workout</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Date</label>
                <input
                  type="date"
                  value={workoutForm.date}
                  onChange={(e) => setWorkoutForm({...workoutForm, date: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Split</label>
                <select
                  value={workoutForm.split_day}
                  onChange={(e) => setWorkoutForm({...workoutForm, split_day: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                >
                  <option>Chest & Shoulders</option>
                  <option>Back</option>
                  <option>Legs</option>
                  <option>Arms</option>
                  <option>Full Body</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Duration (min)</label>
                <input
                  type="number"
                  value={workoutForm.duration}
                  onChange={(e) => setWorkoutForm({...workoutForm, duration: parseInt(e.target.value)})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Intensity (1-10)</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={workoutForm.intensity}
                  onChange={(e) => setWorkoutForm({...workoutForm, intensity: parseInt(e.target.value)})}
                  className="w-full"
                />
                <div className="text-center text-sm text-gray-300 mt-1">{workoutForm.intensity}/10</div>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Notes</label>
              <textarea
                value={workoutForm.notes}
                onChange={(e) => setWorkoutForm({...workoutForm, notes: e.target.value})}
                className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                rows="3"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 rounded transition-colors"
            >
              Log Workout
            </button>
          </form>

          {/* Recent Workouts */}
          {gymSessions.length > 0 && (
            <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6">
              <h3 className="text-lg font-bold text-white mb-4">Today's Workouts</h3>
              <div className="space-y-2">
                {gymSessions.map((session, idx) => (
                  <div key={idx} className="flex justify-between items-center py-2 border-b border-white border-opacity-10">
                    <span className="text-white">{session.split_day}</span>
                    <span className="text-gray-400 text-sm">{session.duration}min · Level {session.intensity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Nutrition Section */}
      {activeSection === 'nutrition' && (
        <div className="space-y-6">
          <form onSubmit={handleAddMeal} className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-bold text-white">Log Meal</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Date</label>
                <input
                  type="date"
                  value={mealForm.date}
                  onChange={(e) => setMealForm({...mealForm, date: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Time</label>
                <input
                  type="time"
                  value={mealForm.time}
                  onChange={(e) => setMealForm({...mealForm, time: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Protein (g)</label>
                <input
                  type="number"
                  value={mealForm.protein_g}
                  onChange={(e) => setMealForm({...mealForm, protein_g: parseFloat(e.target.value)})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Carbs (g)</label>
                <input
                  type="number"
                  value={mealForm.carbs_g}
                  onChange={(e) => setMealForm({...mealForm, carbs_g: parseFloat(e.target.value)})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Fats (g)</label>
                <input
                  type="number"
                  value={mealForm.fats_g}
                  onChange={(e) => setMealForm({...mealForm, fats_g: parseFloat(e.target.value)})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Calories</label>
                <input
                  type="number"
                  value={mealForm.calories}
                  onChange={(e) => setMealForm({...mealForm, calories: parseFloat(e.target.value)})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 rounded transition-colors"
            >
              Log Meal
            </button>
          </form>

          {/* Today's Macros */}
          {todayNutrition && (
            <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6">
              <h3 className="text-lg font-bold text-white mb-4">Today's Macros</h3>
              <div className="space-y-3">
                <MacroBar label="Protein" value={todayNutrition.totals?.protein_g} target={150} color="red" unit="g" />
                <MacroBar label="Carbs" value={todayNutrition.totals?.carbs_g} target={200} color="yellow" unit="g" />
                <MacroBar label="Fats" value={todayNutrition.totals?.fats_g} target={65} color="blue" unit="g" />
              </div>
              <div className="mt-6 pt-4 border-t border-white border-opacity-10">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Total Calories</span>
                  <span className="text-2xl font-bold text-white">{todayNutrition.totals?.calories.toFixed(0) || 0}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Vitals Section */}
      {activeSection === 'vitals' && (
        <div className="space-y-6">
          <form onSubmit={handleUpdateVitals} className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-bold text-white">Update Vitals</h2>
            
            <div>
              <label className="block text-sm text-gray-300 mb-2">Date</label>
              <input
                type="date"
                value={vitalsForm.date}
                onChange={(e) => setVitalsForm({...vitalsForm, date: e.target.value})}
                className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Steps</label>
                <input
                  type="number"
                  value={vitalsForm.steps}
                  onChange={(e) => setVitalsForm({...vitalsForm, steps: parseInt(e.target.value)})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Water (L)</label>
                <input
                  type="number"
                  step="0.1"
                  value={vitalsForm.water_liters}
                  onChange={(e) => setVitalsForm({...vitalsForm, water_liters: parseFloat(e.target.value)})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Sleep (hours)</label>
                <input
                  type="number"
                  step="0.5"
                  value={vitalsForm.sleep_hours}
                  onChange={(e) => setVitalsForm({...vitalsForm, sleep_hours: parseFloat(e.target.value)})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Sleep Quality (1-10)</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={vitalsForm.sleep_quality}
                  onChange={(e) => setVitalsForm({...vitalsForm, sleep_quality: parseInt(e.target.value)})}
                  className="w-full"
                />
                <div className="text-center text-sm text-gray-300 mt-1">{vitalsForm.sleep_quality}/10</div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 rounded transition-colors"
            >
              Update Vitals
            </button>
          </form>

          {/* Current Vitals */}
          {todayVitals && (
            <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6">
              <h3 className="text-lg font-bold text-white mb-4">Today's Vitals</h3>
              <div className="grid grid-cols-2 gap-4">
                <VitalCard icon="👣" label="Steps" value={todayVitals.steps} unit="" />
                <VitalCard icon="💧" label="Water" value={todayVitals.water_liters} unit="L" />
                <VitalCard icon="😴" label="Sleep" value={todayVitals.sleep_hours} unit="h" />
                <VitalCard icon="⭐" label="Quality" value={todayVitals.sleep_quality} unit="/10" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ScoreCard({ label, value, unit, color }) {
  const colorClass = {
    red: 'text-red-400',
    blue: 'text-blue-400',
    green: 'text-green-400',
    yellow: 'text-yellow-400'
  }[color] || 'text-white';

  return (
    <div className="text-center">
      <div className={`text-2xl font-bold ${colorClass} mb-1`}>{value}</div>
      <div className="text-xs text-gray-400">{label}</div>
      <div className="text-xs text-gray-500">{unit}</div>
    </div>
  );
}

function VitalCard({ icon, label, value, unit }) {
  return (
    <div className="bg-white bg-opacity-4 rounded-lg p-4 text-center">
      <div className="text-3xl mb-2">{icon}</div>
      <div className="text-sm text-gray-300 mb-1">{label}</div>
      <div className="text-xl font-bold text-white">{value}{unit}</div>
    </div>
  );
}

function MacroBar({ label, value, target, color, unit }) {
  const percentage = (value / target) * 100;
  const colorClass = {
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    blue: 'bg-blue-500'
  }[color] || 'bg-white';

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm text-gray-300">{label}</span>
        <span className="text-sm text-white font-bold">{value}{unit}</span>
      </div>
      <div className="w-full bg-white bg-opacity-10 rounded-full h-2 overflow-hidden">
        <div 
          className={`${colorClass} h-full transition-all duration-300`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <div className="text-xs text-gray-500 mt-1">Target: {target}{unit}</div>
    </div>
  );
}

function QuickButton({ icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-4 hover:bg-opacity-8 transition-all text-center"
    >
      <div className="text-3xl mb-2">{icon}</div>
      <div className="text-xs font-medium text-white">{label}</div>
    </button>
  );
}
