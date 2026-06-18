'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';

function average(items, field) {
  if (!items.length) return 0;
  return items.reduce((sum, item) => sum + Number(item[field]), 0) / items.length;
}

function calculateResults(cookies, scores) {
  return cookies.map(cookie => {
    const cookieScores = scores.filter(score => score.cookie_id === cookie.id);
    const avgOriginality = average(cookieScores, 'originality');
    const avgTaste = average(cookieScores, 'taste');
    const avgUniformity = average(cookieScores, 'uniformity');
    const avgTexture = average(cookieScores, 'texture');
    const avgTotal = average(cookieScores, 'total_score');
    return {
      id: cookie.id,
      name: cookie.name,
      judgeCount: cookieScores.length,
      avgTotal,
      avgOriginality,
      avgTaste,
      avgUniformity,
      avgTexture
    };
  }).sort((a, b) => {
    if (b.avgTotal !== a.avgTotal) return b.avgTotal - a.avgTotal;
    if (b.avgTaste !== a.avgTaste) return b.avgTaste - a.avgTaste;
    if (b.avgTexture !== a.avgTexture) return b.avgTexture - a.avgTexture;
    return a.name.localeCompare(b.name);
  });
}

export default function ResultsPage() {
  const params = useParams();
  const contestId = params.contestId;
  const [contest, setContest] = useState(null);
  const [results, setResults] = useState([]);
  const [rawScores, setRawScores] = useState([]);

  useEffect(() => {
    if (!contestId) return;
    loadResults();
    const channel = supabase.channel(`results-${contestId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'scores', filter: `contest_id=eq.${contestId}` }, loadResults)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [contestId]);

  async function loadResults() {
    const { data: contestData } = await supabase.from('contests').select('*').eq('id', contestId).single();
    const { data: cookieData } = await supabase.from('cookies').select('*').eq('contest_id', contestId).order('created_at');
    const { data: scoreData } = await supabase.from('scores').select('*').eq('contest_id', contestId);
    setContest(contestData);
    setRawScores(scoreData || []);
    setResults(calculateResults(cookieData || [], scoreData || []));
  }

  function downloadCsv() {
    const header = ['Rank','Cookie','Average Total','Judges','Average Originality','Average Taste','Average Uniformity','Average Texture'];
    const rows = results.map((r, index) => [
      index + 1,
      r.name,
      r.avgTotal.toFixed(2),
      r.judgeCount,
      r.avgOriginality.toFixed(2),
      r.avgTaste.toFixed(2),
      r.avgUniformity.toFixed(2),
      r.avgTexture.toFixed(2)
    ]);
    const csv = [header, ...rows].map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cookie-contest-results.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!contest) return <main><div className="card">Loading...</div></main>;

  return (
    <main>
      <div className="card">
        <h1>{contest.name} Results</h1>
        <p>Cookies are ranked by highest average score. Maximum score is 22.</p>
        <button onClick={loadResults}>Refresh results</button>
        <button className="secondary" onClick={downloadCsv}>Download CSV</button>
        <p className="small">Submitted score cards: {rawScores.length ? new Set(rawScores.map(s => s.judge_id)).size : 0}</p>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Cookie</th>
              <th>Avg / 22</th>
              <th>Judges</th>
              <th>Orig.</th>
              <th>Taste</th>
              <th>Uniformity</th>
              <th>Texture</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, index) => (
              <tr key={r.id}>
                <td>{index + 1}</td>
                <td><strong>{r.name}</strong></td>
                <td>{r.avgTotal.toFixed(2)}</td>
                <td>{r.judgeCount}</td>
                <td>{r.avgOriginality.toFixed(2)}</td>
                <td>{r.avgTaste.toFixed(2)}</td>
                <td>{r.avgUniformity.toFixed(2)}</td>
                <td>{r.avgTexture.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
