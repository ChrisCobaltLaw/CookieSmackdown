'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';

export default function AdminPage() {
  const params = useParams();
  const contestId = params.contestId;
  const [contest, setContest] = useState(null);
  const [cookies, setCookies] = useState([]);
  const [newCookie, setNewCookie] = useState('');
  const [origin, setOrigin] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);
    if (contestId) loadData();
  }, [contestId]);

  async function loadData() {
    const { data: contestData } = await supabase.from('contests').select('*').eq('id', contestId).single();
    const { data: cookieData } = await supabase.from('cookies').select('*').eq('contest_id', contestId).order('created_at');
    setContest(contestData);
    setCookies(cookieData || []);
  }

  async function addCookie(event) {
    event.preventDefault();
    if (!newCookie.trim()) return;
    const { error } = await supabase.from('cookies').insert({ contest_id: contestId, name: newCookie.trim() });
    if (error) setMessage(error.message);
    else {
      setNewCookie('');
      setMessage('Cookie added.');
      loadData();
    }
  }

  async function removeCookie(id) {
    const { error } = await supabase.from('cookies').delete().eq('id', id);
    if (error) setMessage(error.message);
    else loadData();
  }

  async function toggleVoting() {
    const { error } = await supabase.from('contests').update({ is_open: !contest.is_open }).eq('id', contestId);
    if (error) setMessage(error.message);
    else loadData();
  }

  const voteLink = `${origin}/vote/${contestId}`;
  const resultsLink = `${origin}/results/${contestId}`;

  if (!contest) return <main><div className="card">Loading...</div></main>;

  return (
    <main>
      <div className="card">
        <h1>{contest.name}</h1>
        <p>Status: <strong>{contest.is_open ? 'Voting is open' : 'Voting is closed'}</strong></p>
        <button onClick={toggleVoting}>{contest.is_open ? 'Close voting' : 'Open voting'}</button>
        <a className="button secondary" href={`/results/${contestId}`}>View results</a>
      </div>

      <div className="card">
        <h2>Share this voting link</h2>
        <p>Send this link to judges or turn it into a QR code.</p>
        <div className="linkbox">{voteLink}</div>
      </div>

      <div className="card">
        <h2>Results link</h2>
        <div className="linkbox">{resultsLink}</div>
      </div>

      <div className="card">
        <h2>Cookies</h2>
        <form onSubmit={addCookie}>
          <label>Add another cookie</label>
          <input value={newCookie} onChange={e => setNewCookie(e.target.value)} placeholder="Chocolate Chip Bliss" />
          <button type="submit">Add cookie</button>
        </form>
        <table>
          <tbody>
            {cookies.map(cookie => (
              <tr key={cookie.id}>
                <td>{cookie.name}</td>
                <td><button className="ghost" onClick={() => removeCookie(cookie.id)}>Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {message && <p className="notice">{message}</p>}
      </div>
    </main>
  );
}
