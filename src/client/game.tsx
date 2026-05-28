import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { navigateTo } from '@devvit/web/client';
import { context } from '@devvit/web/client';

type FlaggedComment = {
  id: string;
  author: string;
  body: string;
  score: number;
  createdAt: number;
  permalink: string;
};

export const App = () => {
  const [flagged, setFlagged] = useState<FlaggedComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState<'all' | 'high' | 'medium'>('all');

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/dashboard');
      const data = await res.json();
      const newFlagged = data.flagged ?? [];

      // Notify if new toxic comments found
      if (newFlagged.length > flagged.length && flagged.length > 0) {
        const newCount = newFlagged.length - flagged.length;
        setMessage(`🚨 ${newCount} new toxic comment${newCount > 1 ? 's' : ''} detected!`);
        setTimeout(() => setMessage(''), 4000);
      }

      setFlagged(newFlagged);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchDashboard, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleApprove = async (id: string) => {
    await fetch(`/api/approve/${id}`, { method: 'POST' });
    setMessage('✅ Comment approved and restored!');
    setFlagged(f => f.filter(c => c.id !== id));
    setTimeout(() => setMessage(''), 3000);
  };

  const handleRemove = async (id: string) => {
    await fetch(`/api/remove/${id}`, { method: 'POST' });
    setMessage('🗑️ Comment permanently removed!');
    setFlagged(f => f.filter(c => c.id !== id));
    setTimeout(() => setMessage(''), 3000);
  };

  const filtered = flagged.filter(c => {
    if (filter === 'high') return c.score >= 75;
    if (filter === 'medium') return c.score >= 50 && c.score < 75;
    return true;
  });

  const highCount = flagged.filter(c => c.score >= 75).length;
  const medCount = flagged.filter(c => c.score >= 50 && c.score < 75).length;
  const avgScore = flagged.length > 0
    ? Math.round(flagged.reduce((a, c) => a + c.score, 0) / flagged.length)
    : 0;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🛡️</span>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">ToxicGuard</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">u/{context.username ?? 'Mod'}</p>
            </div>
          </div>
          <button
            onClick={fetchDashboard}
            className="text-xs bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-full transition-colors"
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-4">
        {/* Message Toast */}
        {message && (
          <div className="p-3 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-xl text-sm text-center font-medium">
            {message}
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="text-2xl font-bold text-red-500">{flagged.length}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Total</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="text-2xl font-bold text-orange-500">{highCount}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">High Risk</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="text-2xl font-bold text-yellow-500">{avgScore}%</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Avg Score</div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2">
          {(['all', 'high', 'medium'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                filter === f
                  ? 'bg-orange-500 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
              }`}
            >
              {f === 'all' ? `All (${flagged.length})` : f === 'high' ? `High (${highCount})` : `Medium (${medCount})`}
            </button>
          ))}
        </div>

        {/* Comments List */}
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading flagged comments...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-3">✨</div>
            <p className="font-medium text-gray-700 dark:text-gray-300">All clear!</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">No toxic comments found</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((comment) => (
              <div key={comment.id} className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                {/* Comment Header */}
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    u/{comment.author}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    comment.score >= 75
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'
                      : comment.score >= 50
                      ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300'
                      : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300'
                  }`}>
                    ⚠️ {comment.score}% toxic
                  </span>
                </div>

                {/* Toxicity Bar */}
                <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5 mb-2">
                  <div
                    className={`h-1.5 rounded-full ${
                      comment.score >= 75 ? 'bg-red-500' :
                      comment.score >= 50 ? 'bg-orange-500' : 'bg-yellow-500'
                    }`}
                    style={{ width: `${comment.score}%` }}
                  />
                </div>

                {/* Comment Body */}
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
                  "{comment.body}"
                </p>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApprove(comment.id)}
                    className="flex-1 py-2 text-xs font-medium bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                  >
                    ✓ Approve
                  </button>
                  <button
                    onClick={() => handleRemove(comment.id)}
                    className="flex-1 py-2 text-xs font-medium bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                  >
                    ✕ Remove
                  </button>
                  <button
                    onClick={() => navigateTo(`https://reddit.com${comment.permalink}`)}
                    className="px-3 py-2 text-xs font-medium bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
                  >
                    👁️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);