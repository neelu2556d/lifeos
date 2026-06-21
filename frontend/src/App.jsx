import React, { useState, useEffect } from 'react';
import FitnessTab from './components/FitnessTab';
import FinanceTab from './components/FinanceTab';
import MainTab from './components/MainTab';
import NovaTab from './components/NovaTab';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isLoading, setIsLoading] = useState(false);

  // Check backend connection on mount
  useEffect(() => {
    fetch('http://localhost:8000/health')
      .catch(() => {
        console.warn('Backend not running. Some features may not work.');
      });
  }, []);

  // Gradient backgrounds for each tab
  const gradients = {
    home: 'radial-gradient(circle at 30% 30%, rgba(107, 227, 164, 0.3) 0%, rgba(199, 139, 219, 0.3) 50%, rgba(5, 5, 6, 1) 100%)',
    fitness: 'radial-gradient(circle at 50% 50%, rgba(220, 38, 38, 0.4) 0%, rgba(164, 30, 58, 0.2) 40%, rgba(5, 5, 6, 1) 100%)',
    finance: 'radial-gradient(circle at 50% 50%, rgba(0, 208, 132, 0.4) 0%, rgba(0, 208, 132, 0.1) 40%, rgba(5, 5, 6, 1) 100%)',
    main: 'radial-gradient(circle at 50% 50%, rgba(251, 191, 36, 0.4) 0%, rgba(245, 158, 11, 0.2) 40%, rgba(5, 5, 6, 1) 100%)',
    nova: 'radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.4) 0%, rgba(30, 64, 175, 0.2) 40%, rgba(5, 5, 6, 1) 100%)',
  };

  const currentGradient = gradients[activeTab] || gradients.home;

  return (
    <div 
      className="min-h-screen w-full transition-all duration-500"
      style={{ background: currentGradient }}
    >
      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'home' && <HomePage setActiveTab={setActiveTab} />}
        {activeTab === 'fitness' && <FitnessTab />}
        {activeTab === 'finance' && <FinanceTab />}
        {activeTab === 'main' && <MainTab />}
        {activeTab === 'nova' && <NovaTab />}
      </div>

      {/* Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-black bg-opacity-50 backdrop-blur-md border-t border-white border-opacity-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-around items-center">
          <NavButton 
            icon="🏠" 
            label="Home" 
            active={activeTab === 'home'}
            onClick={() => setActiveTab('home')}
          />
          <NavButton 
            icon="💪" 
            label="Fitness" 
            active={activeTab === 'fitness'}
            onClick={() => setActiveTab('fitness')}
          />
          <NavButton 
            icon="💰" 
            label="Finance" 
            active={activeTab === 'finance'}
            onClick={() => setActiveTab('finance')}
          />
          <NavButton 
            icon="🎯" 
            label="Main" 
            active={activeTab === 'main'}
            onClick={() => setActiveTab('main')}
          />
          <NavButton 
            icon="✨" 
            label="Nova" 
            active={activeTab === 'nova'}
            onClick={() => setActiveTab('nova')}
          />
        </div>
      </div>

      {/* Add padding to prevent content overlap with nav */}
      <div className="h-24"></div>
    </div>
  );
}

function NavButton({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-all duration-300 ${
        active 
          ? 'bg-white bg-opacity-20 text-white' 
          : 'bg-transparent text-gray-400 hover:text-white hover:bg-white hover:bg-opacity-10'
      }`}
    >
      <span className="text-2xl">{icon}</span>
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
}

function HomePage({ setActiveTab }) {
  const pillars = [
    {
      id: 'fitness',
      icon: '💪',
      title: 'Fitness',
      description: 'Workouts, macros, progress',
      color: 'from-red-500/20 to-red-900/50'
    },
    {
      id: 'finance',
      icon: '💰',
      title: 'Finance',
      description: 'Leads, net worth, spending',
      color: 'from-teal-500/20 to-teal-900/50'
    },
    {
      id: 'main',
      icon: '🎯',
      title: 'Main',
      description: 'Goals & daily plan',
      color: 'from-yellow-500/20 to-yellow-900/50'
    },
    {
      id: 'nova',
      icon: '✨',
      title: 'Nova',
      description: 'Your AI mentor',
      color: 'from-blue-500/20 to-blue-900/50'
    }
  ];

  return (
    <div className="pt-8 pb-32">
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">LifeOS</h1>
        <p className="text-gray-400 text-lg">Your personal operating system</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {pillars.map((pillar) => (
          <PillarCard 
            key={pillar.id}
            pillar={pillar}
            onClick={() => setActiveTab(pillar.id)}
          />
        ))}
      </div>
    </div>
  );
}

function PillarCard({ pillar, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`bg-gradient-to-br ${pillar.color} backdrop-blur-lg border border-white border-opacity-10 rounded-xl p-8 hover:border-opacity-30 transition-all duration-300 cursor-pointer group text-left`}
    >
      <div className="flex items-start justify-between mb-6">
        <div className="text-5xl">{pillar.icon}</div>
        <span className="text-gray-400 group-hover:text-white transition-colors">→</span>
      </div>
      
      <h2 className="text-2xl font-bold text-white mb-2">{pillar.title}</h2>
      <p className="text-gray-400 text-sm">{pillar.description}</p>
    </button>
  );
}
