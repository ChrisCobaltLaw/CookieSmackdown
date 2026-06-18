'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';

const emptyScore = { originality: '', taste: '', uniformity: '', texture: '' };

export default function VotePage() {
  const params = useParams();
  const contestId = params.contestId;
  const [contest, setContest] = useState(null);
  const [cookies, setCookies] = useState([]);
  const [judgeName, setJudgeName] = useState('');
  const [scores, setScores] = useState({});
  const [status, setStatus] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => { if (contestId) loadData(); }, [contestId]);

  async function loadData() {
    const { data: contestData } = await supabase.from('contests').select('*').eq('id', contestId).single();
    const { data: cookieData } = await supabase.from('cookies').select('*').eq('contest_id', contestId).order('created_at');
    setContest(contestData);
    setCookies(cookieData || []);
    const initialScores = {};
    (cookieData || []).forEach(cookie => { initialScores[cookie.id] = { ...emptyScore }; });
    setScores(initialScores);
  }

  function updateScore(cookieId, field, value) {
    setScores(current => ({
      ...current,
      [cookieId]: { ...current[cookieId], [field]: value }
    }));
  }

  function validate() {
    for (const cookie of cookies) {
      const score = scores[cookie.id];
      const originality = Number(score.originality);
      const taste = Number(score.taste);
      const uniformity = Number(score.uniformity);
      const texture = Number(score.texture);
      if (!Number.isInteger(originality) || originality < 1 || originality > 7) return `${cookie.name}: Originality must be 1 to 7.`;
      if (!Number.isInteger(taste) || taste < 1 || taste > 5) return `${cookie.name}: Taste must be 1 to 5.`;
      if (!Number.isInteger(uniformity) || uniformity < 1 || uniformity > 5) return `${cookie.name}: Uniformity must be 1 to 5.`;
      if (!Number.isInteger(texture) || texture < 1 || texture > 5) return `${cookie.name}: Texture must be 1 to 5.`;
    }
    return '';
  }

  async function submitScores(event) {
    event.preventDefault();
    setStatus('');
    const validationError = validate();
    if (validationError) {
      setStatus(validationError);
      return;
    }

    const { data: judge, error: judgeError } = await supabase
      .from('judges')
      .insert({ contest_id: contestId, judge_name: judgeName.trim() || 'Anonymous Judge' })
      .select()
      .single();

    if (judgeError) {
      setStatus(judgeError.message);
      return;
    }

    const rows = cookies.map(cookie => ({
      contest_id: contestId,
      judge_id: judge.id,
      cookie_id: cookie.id,
      originality: Number(scores[cookie.id].originality),
      taste: Number(scores[cookie.id].taste),
      uniformity: Number(scores[cookie.id].uniformity),
      texture: Number(scores[cookie.id].texture)
    }));

    const { error: scoreError } = await supabase.from('scores').insert(rows);
    if (scoreError) {
      setStatus(scoreError.message);
      return;
    }
    setSubmitted(true);
  }

  if (!contest) return <main><div className="card">Loading...</div></main>;
  if (!contest.is_open) return <main><div className="card"><h1>{contest.name}</h1><p>Voting is closed.</p></div></main>;
  if (submitted) return <main><div className="card success"><h1>Thank you!</h1><p>Your cookie scores were submitted.</p></div></main>;

  return (
    <main>
      <div className="card">
        <h1>{contest.name}</h1>
        <p>Score each cookie. Highest average score wins.</p>
        <p className="small">Originality is 1 to 7. Taste, Uniformity, and Texture are 1 to 5.</p>
      </div>

      <form onSubmit={submitScores}>
        <div className="card">
          <label>Your name</label>
          <input value={judgeName} onChange={e => setJudgeName(e.target.value)} placeholder="Optional" />
        </div>

        {cookies.map(cookie => (
          <div className="card" key={cookie.id}>
            <h2>{cookie.name}</h2>
            <div className="score-grid">
              <label>Originality 1-7<input type="number" min="1" max="7" value={scores[cookie.id]?.originality || ''} onChange={e => updateScore(cookie.id, 'originality', e.target.value)} /></label>
              <label>Taste 1-5<input type="number" min="1" max="5" value={scores[cookie.id]?.taste || ''} onChange={e => updateScore(cookie.id, 'taste', e.target.value)} /></label>
              <label>Uniformity 1-5<input type="number" min="1" max="5" value={scores[cookie.id]?.uniformity || ''} onChange={e => updateScore(cookie.id, 'uniformity', e.target.value)} /></label>
              <label>Texture 1-5<input type="number" min="1" max="5" value={scores[cookie.id]?.texture || ''} onChange={e => updateScore(cookie.id, 'texture', e.target.value)} /></label>
            </div>
          </div>
        ))}

        <button type="submit">Submit scores</button>
        {status && <p className="error">{status}</p>}
      </form>
    </main>
  );
}
