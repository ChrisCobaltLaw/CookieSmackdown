'use client';

import { useState } from 'react';
import { supabase } from '../../../lib/supabase';

export default function NewContestPage() {
  const [name, setName] = useState('Cookie Smackdown');
  const [cookieText, setCookieText] = useState('Chocolate Chip Bliss\nSnickerdoodle Surprise\nBrown Butter Beauty');
  const [status, setStatus] = useState('');

  async function createContest(event) {
    event.preventDefault();
    setStatus('Creating contest...');

    const cookieNames = cookieText
      .split('\n')
      .map(item => item.trim())
      .filter(Boolean);

    if (!name.trim()) {
      setStatus('Please enter a contest name.');
      return;
    }
    if (cookieNames.length === 0) {
      setStatus('Please enter at least one cookie.');
      return;
    }

    const { data: contest, error: contestError } = await supabase
      .from('contests')
      .insert({ name: name.trim(), is_open: true })
      .select()
      .single();

    if (contestError) {
      setStatus(contestError.message);
      return;
    }

    const rows = cookieNames.map(cookieName => ({ contest_id: contest.id, name: cookieName }));
    const { error: cookiesError } = await supabase.from('cookies').insert(rows);

    if (cookiesError) {
      setStatus(cookiesError.message);
      return;
    }

    window.location.href = `/admin/${contest.id}`;
  }

  return (
    <main>
      <div className="card">
        <h1>Create Cookie Smackdown</h1>
        <p className="small">Hosted by Cobalt LLP. Enter one cookie name per line.</p>
        <form onSubmit={createContest}>
          <label>Contest name</label>
          <input value={name} onChange={e => setName(e.target.value)} />

          <label>Cookies</label>
          <textarea rows="8" value={cookieText} onChange={e => setCookieText(e.target.value)} />

          <button type="submit">Create contest</button>
        </form>
        {status && <p className="notice">{status}</p>}
      </div>
    </main>
  );
}
