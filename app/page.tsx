'use client';

import { useState } from 'react';

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);

  const scanRepo = async () => {
    if (!url) return;
    setLoading(true);
    setReport(null);
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repoUrl: url }),
      });
      const data = await res.json();
      setReport(data);
    } catch (e) {
      console.error(e);
      alert('Error scanning repo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-zinc-950 text-white font-mono">
      <div className="z-10 max-w-5xl w-full items-center justify-between text-sm lg:flex mb-12">
        <p className="fixed left-0 top-0 flex w-full justify-center border-b border-zinc-800 bg-zinc-950 pb-6 pt-8 backdrop-blur-2xl lg:static lg:w-auto  lg:rounded-xl lg:border lg:p-4">
          VibeCheck.dev&nbsp;<span className="text-zinc-500">| AI Code Audit</span>
        </p>
      </div>

      <div className="relative flex flex-col place-items-center">
        <h1 className="text-6xl font-bold tracking-tighter mb-4 text-center">
          Is your AI code <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">cooked?</span>
        </h1>
        <p className="text-xl text-zinc-400 mb-12 max-w-2xl text-center">
          Paste your GitHub repo. We check for security holes, scalability traps, and "junior dev" mistakes left by LLMs.
        </p>

        <div className="flex w-full max-w-lg gap-2">
          <input 
            type="text" 
            placeholder="https://github.com/username/repo" 
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <button 
            onClick={scanRepo}
            disabled={loading}
            className="bg-white text-black px-6 py-3 rounded-lg font-bold hover:bg-zinc-200 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Scanning...' : 'Check Vibe'}
          </button>
        </div>
      </div>

      {report && (
        <div className="mt-16 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-8">
          
          {/* Score Card */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 flex flex-col items-center justify-center">
            <div className="text-zinc-500 text-sm uppercase tracking-widest mb-2">Overall Vibe Score</div>
            <div className={`text-9xl font-black ${getScoreColor(report.score)}`}>
              {report.grade}
            </div>
            <div className="mt-4 text-2xl font-bold">{report.score}/100</div>
          </div>

          {/* Details */}
          <div className="space-y-4">
            {report.issues.length === 0 ? (
              <div className="bg-green-950/30 border border-green-900/50 p-6 rounded-xl">
                <h3 className="font-bold text-green-400 mb-2">Clean Code!</h3>
                <p className="text-zinc-400">Your AI actually did a good job. Ship it.</p>
              </div>
            ) : (
              report.issues.map((issue: any, i: number) => (
                <div key={i} className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl hover:border-red-900/50 transition-colors">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{issue.icon}</span>
                    <h3 className="font-bold text-white">{issue.title}</h3>
                  </div>
                  <p className="text-zinc-400 text-sm">{issue.description}</p>
                  {issue.fix && (
                    <div className="mt-4 pt-4 border-t border-zinc-800">
                      <p className="text-xs text-purple-400 font-bold uppercase">Quick Fix:</p>
                      <p className="text-xs text-zinc-500 font-mono mt-1">{issue.fix}</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </main>
  );
}

function getScoreColor(score: number) {
  if (score >= 90) return 'text-green-500';
  if (score >= 70) return 'text-yellow-500';
  return 'text-red-500';
}
