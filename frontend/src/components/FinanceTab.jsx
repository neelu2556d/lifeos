import React, { useState, useEffect } from 'react';
import axios from 'axios';

import API_BASE from '../config';
const API_URL = `${API_BASE}/api/finance`;

export default function FinanceTab() {
  const [activeSection, setActiveSection] = useState('kpi');
  const [leads, setLeads] = useState([]);
  const [outreach, setOutreach] = useState([]);
  const [kpiData, setKpiData] = useState(null);
  const [netWorth, setNetWorth] = useState(null);
  const [spending, setSpending] = useState(null);
  const [loading, setLoading] = useState(false);

  // Form states
  const [leadForm, setLeadForm] = useState({
    name: '',
    company: '',
    contact_email: '',
    contact_phone: '',
    source: 'cold',
    first_contact_date: new Date().toISOString().split('T')[0],
    stage: 'lead',
    estimated_value: 0,
    actual_value: 0,
    close_date: '',
    notes: ''
  });

  const [outreachForm, setOutreachForm] = useState({
    prospect_name: '',
    message_type: 'email',
    message_date: new Date().toISOString().split('T')[0],
    message_content: '',
    reply_received: false,
    reply_date: '',
    follow_up_scheduled: '',
    follow_up_completed: false
  });

  useEffect(() => {
    fetchFinanceData();
  }, []);

  const fetchFinanceData = async () => {
    setLoading(true);
    try {
      const [leadsRes, outreachRes, kpiRes, nwRes, spendRes] = await Promise.all([
        axios.get(`${API_URL}/leads`),
        axios.get(`${API_URL}/outreach`),
        axios.get(`${API_URL}/kpi-dashboard`),
        axios.get(`${API_URL}/net-worth`),
        axios.get(`${API_URL}/spending`)
      ]);
      setLeads(leadsRes.data.leads || []);
      setOutreach(outreachRes.data.outreach || []);
      setKpiData(kpiRes.data);
      setNetWorth(nwRes.data);
      setSpending(spendRes.data.spending);
    } catch (error) {
      console.error('Error fetching finance data:', error);
    }
    setLoading(false);
  };

  const handleAddLead = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/leads`, leadForm);
      alert('Lead added!');
      setLeadForm({
        name: '',
        company: '',
        contact_email: '',
        contact_phone: '',
        source: 'cold',
        first_contact_date: new Date().toISOString().split('T')[0],
        stage: 'lead',
        estimated_value: 0,
        actual_value: 0,
        close_date: '',
        notes: ''
      });
      fetchFinanceData();
    } catch (error) {
      console.error('Error adding lead:', error);
      alert('Error adding lead');
    }
  };

  const handleAddOutreach = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/outreach`, outreachForm);
      alert('Outreach logged!');
      setOutreachForm({
        prospect_name: '',
        message_type: 'email',
        message_date: new Date().toISOString().split('T')[0],
        message_content: '',
        reply_received: false,
        reply_date: '',
        follow_up_scheduled: '',
        follow_up_completed: false
      });
      fetchFinanceData();
    } catch (error) {
      console.error('Error logging outreach:', error);
      alert('Error logging outreach');
    }
  };

  return (
    <div className="pb-32">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Finance</h1>
        <p className="text-gray-400">Leads, net worth & spending</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-white border-opacity-10 overflow-x-auto">
        {['kpi', 'leads', 'outreach', 'networth', 'spending'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveSection(tab)}
            className={`px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
              activeSection === tab
                ? 'text-teal-400 border-b-2 border-teal-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab === 'kpi' && 'KPI Dashboard'}
            {tab === 'leads' && 'Leads'}
            {tab === 'outreach' && 'Outreach'}
            {tab === 'networth' && 'Net Worth'}
            {tab === 'spending' && 'Spending'}
          </button>
        ))}
      </div>

      {/* KPI Dashboard Section */}
      {activeSection === 'kpi' && (
        <div className="space-y-6">
          {kpiData && (
            <>
              {/* KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <KPICard label="Total Leads" value={kpiData.total_leads} unit="" />
                <KPICard label="Reply Rate" value={kpiData.reply_rate_percent} unit="%" />
                <KPICard label="Conversion" value={kpiData.conversion_rate_percent} unit="%" />
                <KPICard label="Pipeline Value" value={`$${(kpiData.total_pipeline_value / 1000).toFixed(0)}K`} unit="" />
                <KPICard label="Closed Value" value={`$${(kpiData.closed_value / 1000).toFixed(0)}K`} unit="" />
              </div>

              {/* Pipeline Stages */}
              <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6">
                <h3 className="text-lg font-bold text-white mb-6">Pipeline by Stage</h3>
                <div className="space-y-4">
                  {Object.entries(kpiData.leads_by_stage).map(([stage, count]) => (
                    <PipelineStage 
                      key={stage}
                      stage={stage} 
                      count={count} 
                      total={kpiData.total_leads}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Leads Section */}
      {activeSection === 'leads' && (
        <div className="space-y-6">
          <form onSubmit={handleAddLead} className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-bold text-white">Add New Lead</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Name</label>
                <input
                  type="text"
                  value={leadForm.name}
                  onChange={(e) => setLeadForm({...leadForm, name: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                  placeholder="Prospect name"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Company</label>
                <input
                  type="text"
                  value={leadForm.company}
                  onChange={(e) => setLeadForm({...leadForm, company: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                  placeholder="Company name"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Email</label>
                <input
                  type="email"
                  value={leadForm.contact_email}
                  onChange={(e) => setLeadForm({...leadForm, contact_email: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Phone</label>
                <input
                  type="text"
                  value={leadForm.contact_phone}
                  onChange={(e) => setLeadForm({...leadForm, contact_phone: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Source</label>
                <select
                  value={leadForm.source}
                  onChange={(e) => setLeadForm({...leadForm, source: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                >
                  <option>cold</option>
                  <option>referral</option>
                  <option>linkedin</option>
                  <option>other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Estimated Value</label>
                <input
                  type="number"
                  value={leadForm.estimated_value}
                  onChange={(e) => setLeadForm({...leadForm, estimated_value: parseFloat(e.target.value)})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                  placeholder="$"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Stage</label>
              <select
                value={leadForm.stage}
                onChange={(e) => setLeadForm({...leadForm, stage: e.target.value})}
                className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
              >
                <option>lead</option>
                <option>contacted</option>
                <option>interested</option>
                <option>negotiating</option>
                <option>closed</option>
                <option>lost</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 rounded transition-colors"
            >
              Add Lead
            </button>
          </form>

          {/* Leads List */}
          {leads.length > 0 && (
            <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6">
              <h3 className="text-lg font-bold text-white mb-4">All Leads ({leads.length})</h3>
              <div className="space-y-2">
                {leads.map((lead, idx) => (
                  <div key={idx} className="flex justify-between items-center py-3 border-b border-white border-opacity-10 last:border-b-0">
                    <div>
                      <div className="text-white font-medium">{lead.name}</div>
                      <div className="text-xs text-gray-400">{lead.company}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-teal-400 font-bold">${lead.estimated_value.toLocaleString()}</div>
                      <div className={`text-xs font-medium ${getStageColor(lead.stage)}`}>{lead.stage}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Outreach Section */}
      {activeSection === 'outreach' && (
        <div className="space-y-6">
          <form onSubmit={handleAddOutreach} className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-bold text-white">Log Outreach</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Prospect Name</label>
                <input
                  type="text"
                  value={outreachForm.prospect_name}
                  onChange={(e) => setOutreachForm({...outreachForm, prospect_name: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Message Type</label>
                <select
                  value={outreachForm.message_type}
                  onChange={(e) => setOutreachForm({...outreachForm, message_type: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                >
                  <option>email</option>
                  <option>linkedin</option>
                  <option>call</option>
                  <option>other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Message</label>
              <textarea
                value={outreachForm.message_content}
                onChange={(e) => setOutreachForm({...outreachForm, message_content: e.target.value})}
                className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                rows="3"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Date Sent</label>
                <input
                  type="date"
                  value={outreachForm.message_date}
                  onChange={(e) => setOutreachForm({...outreachForm, message_date: e.target.value})}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm text-gray-300 mt-6">
                  <input
                    type="checkbox"
                    checked={outreachForm.reply_received}
                    onChange={(e) => setOutreachForm({...outreachForm, reply_received: e.target.checked})}
                  />
                  Reply Received
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 rounded transition-colors"
            >
              Log Outreach
            </button>
          </form>

          {/* Outreach History */}
          {outreach.length > 0 && (
            <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6">
              <h3 className="text-lg font-bold text-white mb-4">Outreach History</h3>
              <div className="space-y-3">
                {outreach.slice(-10).reverse().map((msg, idx) => (
                  <div key={idx} className="flex items-start justify-between py-3 border-b border-white border-opacity-10 last:border-b-0">
                    <div className="flex-1">
                      <div className="text-white font-medium">{msg.prospect_name}</div>
                      <div className="text-xs text-gray-400">{msg.message_type} · {msg.message_date}</div>
                    </div>
                    <div className={`text-xs font-medium px-2 py-1 rounded ${msg.reply_received ? 'bg-green-500 bg-opacity-20 text-green-400' : 'bg-gray-500 bg-opacity-20 text-gray-300'}`}>
                      {msg.reply_received ? 'Replied' : 'No Reply'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Net Worth Section */}
      {activeSection === 'networth' && (
        <div className="space-y-6">
          {netWorth && (
            <>
              <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-8">
                <div className="text-center mb-8">
                  <div className="text-gray-400 text-sm mb-2">Current Net Worth</div>
                  <div className="text-5xl font-bold text-teal-400">
                    ${(netWorth.net_worth / 1000).toFixed(1)}K
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-500 bg-opacity-10 rounded-lg p-4 text-center">
                    <div className="text-green-400 text-sm font-medium mb-1">Total Assets</div>
                    <div className="text-2xl font-bold text-white">${(netWorth.total_assets / 1000).toFixed(1)}K</div>
                  </div>
                  <div className="bg-red-500 bg-opacity-10 rounded-lg p-4 text-center">
                    <div className="text-red-400 text-sm font-medium mb-1">Total Liabilities</div>
                    <div className="text-2xl font-bold text-white">${(netWorth.total_liabilities / 1000).toFixed(1)}K</div>
                  </div>
                </div>
              </div>

              {/* Net Worth History */}
              {netWorth.history && netWorth.history.length > 0 && (
                <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6">
                  <h3 className="text-lg font-bold text-white mb-4">History</h3>
                  <div className="space-y-2">
                    {netWorth.history.slice(-5).reverse().map((entry, idx) => (
                      <div key={idx} className="flex justify-between items-center py-2 border-b border-white border-opacity-10 last:border-b-0">
                        <span className="text-gray-300">{entry.date}</span>
                        <span className="text-teal-400 font-bold">${((entry.bank_balance + entry.investments + entry.property_value + entry.other_assets - entry.debts - entry.loans - entry.credit_card_balance) / 1000).toFixed(1)}K</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Spending Section */}
      {activeSection === 'spending' && (
        <div className="space-y-6">
          {spending && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(spending).map(([category, data]) => (
                  <SpendingCard 
                    key={category}
                    category={category}
                    amount={data.total}
                  />
                ))}
              </div>

              <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-6">
                <h3 className="text-lg font-bold text-white mb-4">Breakdown</h3>
                <div className="space-y-3">
                  {Object.entries(spending).map(([category, data]) => (
                    <SpendingBar 
                      key={category}
                      category={category}
                      amount={data.total}
                      total={Object.values(spending).reduce((sum, cat) => sum + cat.total, 0)}
                    />
                  ))}
                </div>
                <div className="mt-6 pt-4 border-t border-white border-opacity-10">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300 font-medium">Total Spending</span>
                    <span className="text-2xl font-bold text-teal-400">
                      ${Object.values(spending).reduce((sum, cat) => sum + cat.total, 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function KPICard({ label, value, unit }) {
  return (
    <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-4 text-center">
      <div className="text-xs text-gray-400 mb-2">{label}</div>
      <div className="text-2xl font-bold text-teal-400">{value}{unit}</div>
    </div>
  );
}

function PipelineStage({ stage, count, total }) {
  const percentage = (count / total) * 100;
  const colors = {
    lead: 'bg-blue-500',
    contacted: 'bg-cyan-500',
    interested: 'bg-green-500',
    negotiating: 'bg-yellow-500',
    closed: 'bg-emerald-500',
    lost: 'bg-red-500'
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm text-gray-300 capitalize">{stage}</span>
        <span className="text-sm text-white font-bold">{count}</span>
      </div>
      <div className="w-full bg-white bg-opacity-10 rounded-full h-2 overflow-hidden">
        <div 
          className={`${colors[stage]} h-full`}
          style={{ width: `${Math.max(percentage, 5)}%` }}
        />
      </div>
    </div>
  );
}

function SpendingCard({ category, amount }) {
  const icons = {
    'Food': '🍔',
    'Transport': '🚗',
    'Entertainment': '🎬',
    'Subscriptions': '📦',
    'Utilities': '💡',
    'Other': '📝'
  };

  return (
    <div className="bg-white bg-opacity-4 backdrop-blur border border-white border-opacity-10 rounded-lg p-4 text-center">
      <div className="text-3xl mb-2">{icons[category] || '💰'}</div>
      <div className="text-xs text-gray-400 mb-1">{category}</div>
      <div className="text-lg font-bold text-white">${amount.toLocaleString()}</div>
    </div>
  );
}

function SpendingBar({ category, amount, total }) {
  const percentage = (amount / total) * 100;

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm text-gray-300">{category}</span>
        <span className="text-sm text-white font-bold">${amount.toLocaleString()}</span>
      </div>
      <div className="w-full bg-white bg-opacity-10 rounded-full h-2 overflow-hidden">
        <div 
          className="bg-teal-500 h-full"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function getStageColor(stage) {
  const colors = {
    lead: 'text-blue-400',
    contacted: 'text-cyan-400',
    interested: 'text-green-400',
    negotiating: 'text-yellow-400',
    closed: 'text-emerald-400',
    lost: 'text-red-400'
  };
  return colors[stage] || 'text-gray-400';
}
