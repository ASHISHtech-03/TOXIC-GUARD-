import './index.css';
import { navigateTo } from '@devvit/web/client';
import { context } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

type FlaggedComment = {
  id: string;
  author: string;
  body: string;
  score: number;
  createdAt: number;
  permalink: string;
};

export const Splash = () => {
  const [flagged, setFlagged] = useState<FlaggedComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/dashboard');
      const data = await res.json();
      setFlagged(data.flagged ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboard(); }, []);

  const handleApprove = async (id: string) => {
    await fetch(`/api/approve/${id}`, { method: 'POST' });
    setMessage('✅ Comment approved!');
    setFlagged(f => f.filter(c => c.id !== id));
  };

  const handleRemove = async (id: string) => {
    await fetch(`/api/remove/${id}`, { method: 'POST' });
    setMessage('🗑️ Comment permanently removed!');
    setFlagged(f => f.filter(c => c.id !== id));
  };

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-900 p-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white text-xl">🛡️</div>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">ToxicGuard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Welcome, {context.username ?? 'Mod'}</p>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className="mb-4 p-3 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-lg text-sm">
          {message}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-red-50 dark:bg-red-900/30 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-red-600 dark:text-red-400">{flagged.length}</div>
          <div className="text-xs text-red-500 dark:text-red-400 mt-1">Flagged Comments</div>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/30 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
            {flagged.length > 0 ? Math.round(flagged.reduce((a, c) => a + c.score, 0) / flagged.length) : 0}%
          </div>
          <div className="text-xs text-orange-500 dark:text-orange-400 mt-1">Avg Toxicity</div>
        </div>
      </div>

      {/* Flagged Comments List */}
      <div className="flex-1">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">
          Flagged Comments
        </h2>

        {loading ? (
          <div className="text-center text-gray-500 py-8">Loading...</div>
        ) : flagged.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">✨</div>
            <p className="text-gray-500 dark:text-gray-400">No toxic comments detected!</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Your community is clean</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {flagged.map((comment) => (
              <div key={comment.id} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">u/{comment.author}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    comment.score >= 75 ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' :
                    comment.score >= 50 ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300' :
                    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300'
                  }`}>
                    {comment.score}% toxic
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">{comment.body}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApprove(comment.id)}
                    className="flex-1 py-1.5 text-xs bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                  >
                    ✓ Approve
                  </button>
                  <button
                    onClick={() => handleRemove(comment.id)}
                    className="flex-1 py-1.5 text-xs bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                  >
                    ✕ Remove
                  </button>
                  <button
                    onClick={() => navigateTo(`https://reddit.com${comment.permalink}`)}
                    className="px-3 py-1.5 text-xs bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
                  >
                    View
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
    <Splash />
  </StrictMode>
);