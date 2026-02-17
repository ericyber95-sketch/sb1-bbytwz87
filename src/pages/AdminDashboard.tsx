import { useState, useEffect, FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { UserProfile, Prediction } from '../types';
import { Shield, Users, TrendingUp, Plus, Edit, Trash2, Clock, LogOut } from 'lucide-react';

const ADMIN_EMAIL = 'admin@betmaster.com';
const ADMIN_PASSWORD = 'Admin@123456';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState<'users' | 'predictions' | 'history'>('users');

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [historyPredictions, setHistoryPredictions] = useState<Prediction[]>([]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingPrediction, setEditingPrediction] = useState<Prediction | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    league: '',
    match_date: '',
    tip: '',
    odds: '',
    type: 'free' as 'free' | 'vip',
  });

  useEffect(() => {
    const adminAuth = localStorage.getItem('adminAuth');
    if (adminAuth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUsers();
      fetchPredictions();
      fetchHistory();
    }
  }, [isAuthenticated]);

  function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      localStorage.setItem('adminAuth', 'true');
      setIsAuthenticated(true);
    } else {
      setError('Invalid credentials');
    }
  }

  function handleLogout() {
    localStorage.removeItem('adminAuth');
    setIsAuthenticated(false);
  }

  async function fetchUsers() {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    setUsers(data || []);
  }

  async function fetchPredictions() {
    const { data } = await supabase
      .from('predictions')
      .select('*')
      .eq('is_history', false)
      .order('created_at', { ascending: false });
    setPredictions(data || []);
  }

  async function fetchHistory() {
    const { data } = await supabase
      .from('predictions')
      .select('*')
      .eq('is_history', true)
      .order('created_at', { ascending: false });
    setHistoryPredictions(data || []);
  }

  async function approveUser(userId: string) {
    await supabase.from('profiles').update({ status: 'approved' }).eq('id', userId);
    fetchUsers();
  }

  async function deleteUser(userId: string) {
    if (confirm('Are you sure you want to delete this user?')) {
      await supabase.from('profiles').delete().eq('id', userId);
      fetchUsers();
    }
  }

  async function handleAddPrediction(e: FormEvent) {
    e.preventDefault();

    if (editingPrediction) {
      await supabase.from('predictions').update(formData).eq('id', editingPrediction.id);
      setEditingPrediction(null);
    } else {
      await supabase.from('predictions').insert(formData);
    }

    setFormData({
      title: '',
      league: '',
      match_date: '',
      tip: '',
      odds: '',
      type: 'free',
    });
    setShowAddForm(false);
    fetchPredictions();
  }

  async function deletePrediction(id: string) {
    if (confirm('Are you sure you want to delete this prediction?')) {
      await supabase.from('predictions').delete().eq('id', id);
      fetchPredictions();
      fetchHistory();
    }
  }

  async function moveToHistory(prediction: Prediction) {
    const result = prompt('Enter result (win/loss):');
    if (result === 'win' || result === 'loss') {
      await supabase
        .from('predictions')
        .update({ is_history: true, result })
        .eq('id', prediction.id);
      fetchPredictions();
      fetchHistory();
    }
  }

  async function updateResult(id: string, result: 'win' | 'loss') {
    await supabase.from('predictions').update({ result }).eq('id', id);
    fetchHistory();
  }

  function startEdit(prediction: Prediction) {
    setEditingPrediction(prediction);
    setFormData({
      title: prediction.title,
      league: prediction.league,
      match_date: prediction.match_date,
      tip: prediction.tip,
      odds: prediction.odds,
      type: prediction.type,
    });
    setShowAddForm(true);
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-[#F59E0B]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="text-[#F59E0B]" size={40} />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
            <p className="text-gray-400">Secure access only</p>
          </div>

          <div className="bg-[#151923] rounded-xl p-8 border border-gray-800">
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0A0E1A] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#F59E0B]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0A0E1A] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#F59E0B]"
                  required
                />
              </div>

              {error && <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-lg text-sm">{error}</div>}

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white py-3 rounded-lg font-semibold hover:opacity-90"
              >
                Login
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="bg-[#151923] border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-[#F59E0B]">Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500/10 text-red-400 border border-red-500 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-500/20 flex items-center gap-2"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <nav className="bg-[#151923] border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveSection('users')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all ${
                activeSection === 'users' ? 'text-[#F59E0B] border-b-2 border-[#F59E0B]' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Users size={20} />
              Users
            </button>
            <button
              onClick={() => setActiveSection('predictions')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all ${
                activeSection === 'predictions' ? 'text-[#F59E0B] border-b-2 border-[#F59E0B]' : 'text-gray-400 hover:text-white'
              }`}
            >
              <TrendingUp size={20} />
              Predictions
            </button>
            <button
              onClick={() => setActiveSection('history')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all ${
                activeSection === 'history' ? 'text-[#F59E0B] border-b-2 border-[#F59E0B]' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Clock size={20} />
              History
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeSection === 'users' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">User Management</h2>
            <div className="bg-[#151923] rounded-xl overflow-hidden border border-gray-800">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#0A0E1A]">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Email</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Registered</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-[#0A0E1A] transition-colors">
                        <td className="px-6 py-4 text-white">{user.full_name}</td>
                        <td className="px-6 py-4 text-gray-300">{user.email}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              user.status === 'approved'
                                ? 'bg-green-500/20 text-green-400 border border-green-500'
                                : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500'
                            }`}
                          >
                            {user.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-300 text-sm">
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            {user.status === 'pending' && (
                              <button
                                onClick={() => approveUser(user.id)}
                                className="bg-green-500/10 text-green-400 border border-green-500 px-3 py-1 rounded text-sm hover:bg-green-500/20"
                              >
                                Approve
                              </button>
                            )}
                            <button
                              onClick={() => deleteUser(user.id)}
                              className="bg-red-500/10 text-red-400 border border-red-500 px-3 py-1 rounded text-sm hover:bg-red-500/20"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'predictions' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Predictions Management</h2>
              <button
                onClick={() => {
                  setShowAddForm(true);
                  setEditingPrediction(null);
                  setFormData({
                    title: '',
                    league: '',
                    match_date: '',
                    tip: '',
                    odds: '',
                    type: 'free',
                  });
                }}
                className="bg-[#F59E0B] text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 flex items-center gap-2"
              >
                <Plus size={20} />
                Add Prediction
              </button>
            </div>

            {showAddForm && (
              <div className="bg-[#151923] rounded-xl p-6 mb-6 border border-gray-800">
                <h3 className="text-xl font-bold text-white mb-4">
                  {editingPrediction ? 'Edit Prediction' : 'Add New Prediction'}
                </h3>
                <form onSubmit={handleAddPrediction} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Match Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-2 bg-[#0A0E1A] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#F59E0B]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">League</label>
                    <input
                      type="text"
                      value={formData.league}
                      onChange={(e) => setFormData({ ...formData, league: e.target.value })}
                      className="w-full px-4 py-2 bg-[#0A0E1A] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#F59E0B]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Match Date</label>
                    <input
                      type="date"
                      value={formData.match_date}
                      onChange={(e) => setFormData({ ...formData, match_date: e.target.value })}
                      className="w-full px-4 py-2 bg-[#0A0E1A] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#F59E0B]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Tip</label>
                    <input
                      type="text"
                      value={formData.tip}
                      onChange={(e) => setFormData({ ...formData, tip: e.target.value })}
                      className="w-full px-4 py-2 bg-[#0A0E1A] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#F59E0B]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Odds</label>
                    <input
                      type="text"
                      value={formData.odds}
                      onChange={(e) => setFormData({ ...formData, odds: e.target.value })}
                      className="w-full px-4 py-2 bg-[#0A0E1A] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#F59E0B]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as 'free' | 'vip' })}
                      className="w-full px-4 py-2 bg-[#0A0E1A] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#F59E0B]"
                    >
                      <option value="free">Free</option>
                      <option value="vip">VIP</option>
                    </select>
                  </div>
                  <div className="md:col-span-2 flex gap-2">
                    <button
                      type="submit"
                      className="bg-[#F59E0B] text-white px-6 py-2 rounded-lg font-medium hover:opacity-90"
                    >
                      {editingPrediction ? 'Update' : 'Add'} Prediction
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddForm(false);
                        setEditingPrediction(null);
                      }}
                      className="bg-gray-700 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {predictions.map((prediction) => (
                <div key={prediction.id} className="bg-[#151923] rounded-xl p-6 border border-gray-800">
                  <h3 className="text-xl font-bold text-white mb-2">{prediction.title}</h3>
                  <p className="text-sm text-gray-400 mb-4">{prediction.league}</p>
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Date:</span>
                      <span className="text-white">{new Date(prediction.match_date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Tip:</span>
                      <span className="text-white">{prediction.tip}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Odds:</span>
                      <span className="text-[#F59E0B] font-bold">{prediction.odds}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Type:</span>
                      <span className={prediction.type === 'vip' ? 'text-[#F59E0B]' : 'text-teal-400'}>
                        {prediction.type.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => startEdit(prediction)}
                      className="flex items-center gap-1 bg-blue-500/10 text-blue-400 border border-blue-500 px-3 py-1 rounded text-sm hover:bg-blue-500/20"
                    >
                      <Edit size={14} />
                      Edit
                    </button>
                    <button
                      onClick={() => moveToHistory(prediction)}
                      className="flex items-center gap-1 bg-purple-500/10 text-purple-400 border border-purple-500 px-3 py-1 rounded text-sm hover:bg-purple-500/20"
                    >
                      <Clock size={14} />
                      History
                    </button>
                    <button
                      onClick={() => deletePrediction(prediction.id)}
                      className="flex items-center gap-1 bg-red-500/10 text-red-400 border border-red-500 px-3 py-1 rounded text-sm hover:bg-red-500/20"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'history' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">History</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {historyPredictions.map((prediction) => (
                <div key={prediction.id} className="bg-[#151923] rounded-xl p-6 border border-gray-800">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-white">{prediction.title}</h3>
                    {prediction.result && (
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          prediction.result === 'win'
                            ? 'bg-green-500/20 text-green-400 border border-green-500'
                            : 'bg-red-500/20 text-red-400 border border-red-500'
                        }`}
                      >
                        {prediction.result === 'win' ? 'WIN' : 'LOSS'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-400 mb-4">{prediction.league}</p>
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Date:</span>
                      <span className="text-white">{new Date(prediction.match_date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Tip:</span>
                      <span className="text-white">{prediction.tip}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Odds:</span>
                      <span className="text-[#F59E0B] font-bold">{prediction.odds}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateResult(prediction.id, 'win')}
                      className="flex-1 bg-green-500/10 text-green-400 border border-green-500 px-3 py-1 rounded text-sm hover:bg-green-500/20"
                    >
                      Win
                    </button>
                    <button
                      onClick={() => updateResult(prediction.id, 'loss')}
                      className="flex-1 bg-red-500/10 text-red-400 border border-red-500 px-3 py-1 rounded text-sm hover:bg-red-500/20"
                    >
                      Loss
                    </button>
                    <button
                      onClick={() => deletePrediction(prediction.id)}
                      className="bg-gray-700 text-white px-3 py-1 rounded text-sm hover:bg-gray-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
