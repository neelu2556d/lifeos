import React, { useState, useEffect } from 'react';
import axios from 'axios';

import API_BASE from '../config';
const API_URL = `${API_BASE}/api/nova`;

export default function NovaTab() {
  const [activeSection, setActiveSection] = useState('briefing');
  const [identity, setIdentity] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [briefing, setBriefing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [inputMessage, setInputMessage] = useState('');

  // Identity form state
  const [identityForm, setIdentityForm] = useState({
    emotions: [],
    thoughts: [],
    actions: [],
    beliefs: [],
    ideal_decisions: []
  });

  const [newEmotion, setNewEmotion] = useState('');
  const [newThought, setNewThought] = useState('');
  const [newAction, setNewAction] = useState('');
  const [newBelief, setNewBelief] = useState('');
  const [newDecision, setNewDecision] = useState('');

  useEffect(() => {
    fetchIdentity();
    if (activeSection === 'briefing') {
      fetchBriefing();
    }
  }, []);

  const fetchIdentity = async () => {
    try {
      const res = await axios.get(`${API_URL}/identity-config`);
      const prof = res.data.identity_profile || {};
      setIdentity(prof);
      setIdentityForm(prof);
    } catch (error) {
      console.error('Error fetching identity:', error);
    }
  };

  const fetchBriefing = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/briefing`);
      setBriefing(res.data);
    } catch (error) {
      console.error('Error fetching briefing:', error);
    }
    setLoading(false);
  };

  const handleSaveIdentity = async () => {
    try {
      await axios.put(`${API_URL}/identity-config`, identityForm);
      alert('Identity profile saved!');
      fetchIdentity();
    } catch (error) {
      console.error('Error saving identity:', error);
      alert('Error saving identity');
    }
  };

  const handleAddEmotion = () => {
    if (newEmotion.trim()) {
      setIdentityForm({
        ...identityForm,
        emotions: [...identityForm.emotions, newEmotion]
      });
      setNewEmotion('');
    }
  };

  const handleAddThought = () => {
    if (newThought.trim()) {
      setIdentityForm({
        ...identityForm,
        thoughts: [...identityForm.thoughts, newThought]
      });
      setNewThought('');
    }
  };

  const handleAddAction = () => {
    if (newAction.trim()) {
      setIdentityForm({
        ...identityForm,
        actions: [...identityForm.actions, newAction]
      });
      setNewAction('');
    }
  };

  const handleAddBelief = () => {
    if (newBelief.trim()) {
      setIdentityForm({
        ...identityForm,
        beliefs: [...identityForm.beliefs, newBelief]
      });
      setNewBelief('');
    }
  };

  const handleAddDecision = () => {
    if (newDecision.trim()) {
      setIdentityForm({
        ...identityForm,
        ideal_decisions: [...identityForm.ideal_decisions, newDecision]
      });
      setNewDecision('');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMsg = {
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    setChatMessages([...chatMessages, userMsg]);
    setInputMessage('');

    try {
      const res = await axios.post(`${API_URL}/chat?user_message=${encodeURIComponent(inputMessage)}`);
      const assistantMsg = {
        role: 'assistant',
        content: res.data.nova_response,
        timestamp: res.data.timestamp
      };
      setChatMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Error communicating with Nova');
    }
  };

  const removeItem = (list, item) => {
    return list.filter(i => i !== item);
  };

  return (
    <div className="pb-32">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Nova</h1>
        <p className="text-gray-400">Your personal AI mentor</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-white border-opacity-10 overflow-x-auto">
        {['briefing', 'chat', 'identity'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveSection(tab)}
            className={`px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
              activeSection === tab
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab === 'briefing' && 'Daily Briefing'}
            {tab === 'chat' && 'Chat'}
            {tab === 'identity' && 'Your Identity'}
          </button>
        ))}
      </div>

      {/* Daily Briefing */}
      {activeSection === 'briefing' && (
        <div className="space-y-6">
          {briefing ? (
            <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-8">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white border-opacity-10">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-2xl">✨</div>
                <div>
                  <h2 className="text-xl font-bold text-white">Nova</h2>
                  <p className="text-sm text-gray-400">Your personal AI mentor</p>
                </div>
              </div>

              <div className="prose prose-invert max-w-none">
                <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">{briefing.briefing}</p>
              </div>

              <div className="mt-6 text-xs text-gray-500">
                Generated: {new Date(briefing.timestamp).toLocaleString()}
              </div>
            </div>
          ) : (
            <button
              onClick={fetchBriefing}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-lg transition-colors"
              disabled={loading}
            >
              {loading ? 'Generating...' : 'Get Daily Briefing'}
            </button>
          )}
        </div>
      )}

      {/* Chat */}
      {activeSection === 'chat' && (
        <div className="space-y-6">
          <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6 min-h-96 flex flex-col">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto mb-4 space-y-4">
              {chatMessages.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  <div className="text-4xl mb-4">✨</div>
                  <p>Start a conversation with Nova</p>
                  <p className="text-sm mt-2">Ask anything and I'll respond from your future self's perspective</p>
                </div>
              ) : (
                chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.role === 'user'
                        ? 'bg-blue-500 bg-opacity-20 text-white'
                        : 'bg-white bg-opacity-10 text-gray-200'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask Nova anything..."
                className="flex-1 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg px-4 py-2 text-white text-sm placeholder-gray-500"
              />
              <button
                type="submit"
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors font-medium"
              >
                →
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Identity Configuration */}
      {activeSection === 'identity' && (
        <div className="space-y-6">
          <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6">
            <h2 className="text-xl font-bold text-white mb-6">Train Your Future Self</h2>
            
            {/* Emotions */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-white mb-3">Emotions You Want To Feel</h3>
              <div className="space-y-2 mb-4">
                {identityForm.emotions.map((emotion, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white bg-opacity-8 px-3 py-2 rounded">
                    <span className="text-white">{emotion}</span>
                    <button
                      type="button"
                      onClick={() => setIdentityForm({
                        ...identityForm,
                        emotions: removeItem(identityForm.emotions, emotion)
                      })}
                      className="text-red-400 hover:text-red-300"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newEmotion}
                  onChange={(e) => setNewEmotion(e.target.value)}
                  placeholder="e.g., clarity, confidence, peace"
                  className="flex-1 bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddEmotion()}
                />
                <button
                  type="button"
                  onClick={handleAddEmotion}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Thoughts */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-white mb-3">Thoughts You Want To Think</h3>
              <div className="space-y-2 mb-4">
                {identityForm.thoughts.map((thought, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white bg-opacity-8 px-3 py-2 rounded">
                    <span className="text-white">{thought}</span>
                    <button
                      type="button"
                      onClick={() => setIdentityForm({
                        ...identityForm,
                        thoughts: removeItem(identityForm.thoughts, thought)
                      })}
                      className="text-red-400 hover:text-red-300"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newThought}
                  onChange={(e) => setNewThought(e.target.value)}
                  placeholder="e.g., growth mindset, possibility thinking"
                  className="flex-1 bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddThought()}
                />
                <button
                  type="button"
                  onClick={handleAddThought}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-white mb-3">Actions You Want To Take</h3>
              <div className="space-y-2 mb-4">
                {identityForm.actions.map((action, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white bg-opacity-8 px-3 py-2 rounded">
                    <span className="text-white">{action}</span>
                    <button
                      type="button"
                      onClick={() => setIdentityForm({
                        ...identityForm,
                        actions: removeItem(identityForm.actions, action)
                      })}
                      className="text-red-400 hover:text-red-300"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newAction}
                  onChange={(e) => setNewAction(e.target.value)}
                  placeholder="e.g., consistent, bold, aligned"
                  className="flex-1 bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddAction()}
                />
                <button
                  type="button"
                  onClick={handleAddAction}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Beliefs */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-white mb-3">Beliefs You Want To Hold</h3>
              <div className="space-y-2 mb-4">
                {identityForm.beliefs.map((belief, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white bg-opacity-8 px-3 py-2 rounded">
                    <span className="text-white">{belief}</span>
                    <button
                      type="button"
                      onClick={() => setIdentityForm({
                        ...identityForm,
                        beliefs: removeItem(identityForm.beliefs, belief)
                      })}
                      className="text-red-400 hover:text-red-300"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newBelief}
                  onChange={(e) => setNewBelief(e.target.value)}
                  placeholder="e.g., I am disciplined, I create value"
                  className="flex-1 bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddBelief()}
                />
                <button
                  type="button"
                  onClick={handleAddBelief}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Ideal Decisions */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-white mb-3">Ideal Decisions Your Future Self Makes</h3>
              <div className="space-y-2 mb-4">
                {identityForm.ideal_decisions.map((decision, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white bg-opacity-8 px-3 py-2 rounded">
                    <span className="text-white">{decision}</span>
                    <button
                      type="button"
                      onClick={() => setIdentityForm({
                        ...identityForm,
                        ideal_decisions: removeItem(identityForm.ideal_decisions, decision)
                      })}
                      className="text-red-400 hover:text-red-300"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newDecision}
                  onChange={(e) => setNewDecision(e.target.value)}
                  placeholder="e.g., Always invest in myself, Choose growth over comfort"
                  className="flex-1 bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddDecision()}
                />
                <button
                  type="button"
                  onClick={handleAddDecision}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Save Button */}
            <button
              onClick={handleSaveIdentity}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-lg transition-colors"
            >
              Save Identity Profile
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
