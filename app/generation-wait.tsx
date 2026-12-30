'use client';

import {useEffect, useState} from 'react';

export const GENERATION_WAIT_MS = 300_000;
const WAIT_SECONDS = GENERATION_WAIT_MS / 1000;

export function GenerationWait({task = 'latex'}: {task?: 'latex' | 'questions'}) {
  const [startedAt] = useState(() => Date.now());
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const interval = window.setInterval(() => setElapsed(Math.min(WAIT_SECONDS, Math.floor((Date.now() - startedAt) / 1000))), 250);
    return () => window.clearInterval(interval);
  }, [startedAt]);
  const time = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;
  return <div className="guide-backdrop screen-ui"><section className="endpoint-dialog generation-wait" role="dialog" aria-modal="true" aria-labelledby="generation-title">
    <div className="guide-dialog-top">{task === 'latex' ? 'LATEX EXPORT' : 'CLIENT QUESTIONS'}</div>
    <h2 id="generation-title">{task === 'latex' ? 'Generating your .tex file' : 'Generating client questions'}</h2>
    <p>{task === 'latex' ? 'Please wait up to 5 minutes for the model to prepare your brief. Your download will start automatically when it is ready.' : 'Please wait up to 5 minutes for the model to prepare your questions. They will appear here automatically when ready.'}</p>
    <div className="generation-time" role="timer" aria-label={`${elapsed} seconds elapsed`}>{time} <span>elapsed · 5:00 timeout</span></div>
    <progress max={WAIT_SECONDS} value={elapsed} aria-label="Time elapsed before timeout" />
  </section></div>;
}
