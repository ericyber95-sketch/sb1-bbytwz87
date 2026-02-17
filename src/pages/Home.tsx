import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Prediction } from '../types';
import { Trophy, Crown, Clock, Lock, LogOut, LogIn } from 'lucide-react';

type TabType = 'free' | 'vip' | 'history';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('free');
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPredictions();
  }, [activeTab]);

  async function fetchPredictions() {
    setLoading(true);
    try {
      let query = supabase.from('predictions').select('*').order('created_at', { ascending: false });

      if (activeTab === 'history') {
        query = query.eq('is_history', true);
      } else {
        query = query.eq('is_history', false).eq('type', activeTab);
      }

      const { data } = await query;
      setPredictions(data || []);
    } catch (error) {
      console.error('Error fetching predictions:', error);
    } finally {
      setLoading(false);
    }
  }

  function renderPredictionCard(prediction: Prediction) {
    const isHistory = prediction.is_history;
    const accentColor = prediction.type === 'free' ? 'border-teal-500' : 'border-[#F59E0B]';

    return (
      <div
        key={prediction.id}
        className={`bg-[#151923] rounded-xl p-6 border-l-4 ${accentColor} shadow-xl hover:shadow-2xl transition-all duration-300`}
      >
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-1">{prediction.title}</h3>
            <p className="text-sm text-gray-400">{prediction.league}</p>
          </div>
          {isHistory && prediction.result && (
            <div
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                prediction.result === 'win'
                  ? 'bg-green-500/20 text-green-400 border border-green-500'
                  : 'bg-red-500/20 text-red-400 border border-red-500'
              }`}
            >
              {prediction.result === 'win' ? '✅ WIN' : '❌ LOSS'}
            </div>
          )}
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between">
            <span className="text-gray-400 text-sm">Tarehe:</span>
            <span className="text-white font-medium text-sm">
              {new Date(prediction.match_date).toLocaleDateString('sw-TZ')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400 text-sm">Tip:</span>
            <span className="text-white font-semibold text-sm">{prediction.tip}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400 text-sm">Odds:</span>
            <span className="text-[#F59E0B] font-bold text-sm">{prediction.odds}</span>
          </div>
        </div>
      </div>
    );
  }

  function renderVIPLocked() {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="bg-[#151923] rounded-xl p-12 border border-gray-800 text-center max-w-md">
          <div className="w-20 h-20 bg-[#F59E0B]/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="text-[#F59E0B]" size={40} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">Sehemu ya VIP Imefungwa</h2>
          <p className="text-gray-400 mb-8">
            Sehemu hii ni ya VIP tu. Wasiliana nasi kupata ufikiaji wa VIP.
          </p>
          <a
            href="https://wa.me/255XXXXXXXXX"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-500 text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-all"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
            </svg>
            Wasiliana Nasi
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <header className="bg-[#151923] border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-3xl md:text-4xl font-bold text-[#F59E0B]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
            BETMASTER
          </h1>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="text-right hidden md:block">
                  <p className="text-white text-sm font-medium">{user.full_name}</p>
                  <p className="text-xs text-gray-400">
                    {user.status === 'approved' ? '✅ Approved' : '⏳ Pending'}
                  </p>
                </div>
                <button
                  onClick={signOut}
                  className="bg-red-500/10 text-red-400 border border-red-500 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-all flex items-center gap-2"
                >
                  <LogOut size={16} />
                  <span className="hidden md:inline">Toka</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="bg-[#F59E0B] text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-all flex items-center gap-2"
              >
                <LogIn size={16} />
                Ingia
              </button>
            )}
          </div>
        </div>
      </header>

      <nav className="bg-[#151923] border-b border-gray-800 sticky top-16 z-40 md:static">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-around md:justify-center md:gap-8">
            <button
              onClick={() => setActiveTab('free')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all relative ${
                activeTab === 'free'
                  ? 'text-teal-400 border-b-2 border-teal-400'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Trophy size={20} />
              <span className="hidden md:inline">FREE</span>
            </button>
            <button
              onClick={() => setActiveTab('vip')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all relative ${
                activeTab === 'vip'
                  ? 'text-[#F59E0B] border-b-2 border-[#F59E0B]'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Crown size={20} />
              <span className="hidden md:inline">VIP</span>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all relative ${
                activeTab === 'history'
                  ? 'text-blue-400 border-b-2 border-blue-400'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Clock size={20} />
              <span className="hidden md:inline">HISTORY</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-[#151923] rounded-xl p-6 animate-pulse">
                <div className="h-6 bg-gray-700 rounded mb-4"></div>
                <div className="h-4 bg-gray-700 rounded w-2/3 mb-6"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-700 rounded"></div>
                  <div className="h-4 bg-gray-700 rounded"></div>
                  <div className="h-4 bg-gray-700 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : activeTab === 'vip' && (!user || user.status === 'pending') ? (
          renderVIPLocked()
        ) : predictions.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">Hakuna predictions kwa sasa</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {predictions.map(renderPredictionCard)}
          </div>
        )}
      </main>
    </div>
  );
}
