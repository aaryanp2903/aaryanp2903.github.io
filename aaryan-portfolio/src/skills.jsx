import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';

const PROJECTS = [
  ['MedLLM', ['LLaMA 3.2','QLoRA','PEFT','Gradio']],
  ['SignTalkAI', ['MediaPipe','CNN']],
  ['StockBot', ['LangChain','Gemini API','Flask']],
  ['Spam Classifier', ['TF-IDF','Scikit-learn']],
  ['Marks Predictor', ['Regression','Flask']],
];
const TOOLS = [...new Set(PROJECTS.flatMap(p => p[1]))];

function Explorer() {
  const [tool, setTool] = useState('Flask');
  return (
    <div className="explore">
      <h2>Which project used what?</h2>
      <div className="chips" role="group" aria-label="Pick a tool">
        {TOOLS.map(t => <button key={t} type="button" className="tool" aria-pressed={t === tool} onClick={() => setTool(t)}>{t}</button>)}
      </div>
      <ul aria-live="polite">
        {PROJECTS.map(([name, uses]) => <li key={name} className={uses.includes(tool) ? 'hit' : ''}>{name}<span>{uses.includes(tool) ? 'Uses ' + tool : ''}</span></li>)}
      </ul>
    </div>
  );
}
const el = document.getElementById('skills');
if (el) createRoot(el).render(<Explorer />);
