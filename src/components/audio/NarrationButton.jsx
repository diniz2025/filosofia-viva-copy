import React, { useEffect, useRef, useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { speak, stopSpeaking, onSpeechChange, speechSupported } from '@/lib/audio';

// Botao "Ouvir": narra o texto informado com a voz do navegador.
export default function NarrationButton({ text, label = 'Ouvir', className = '', iconClass = 'w-4 h-4' }) {
  const [supported] = useState(() => speechSupported());
  const [active, setActive] = useState(false);
  const myToken = useRef(null);

  useEffect(() => onSpeechChange((t) => setActive(t !== null && t === myToken.current)), []);

  useEffect(() => () => { if (myToken.current) stopSpeaking(); }, []);

  if (!supported || !text) return null;

  const toggle = () => {
    if (active) {
      stopSpeaking();
      myToken.current = null;
    } else {
      myToken.current = speak(text);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      title={active ? 'Parar narracao' : 'Ouvir em voz alta'}
      aria-label={active ? 'Parar narracao' : label}
      className={
        className ||
        'clay-button inline-flex items-center gap-2 px-4 py-2 rounded-[12px] text-sm font-semibold bg-white/70 text-gray-700 hover:scale-105 transition-transform'
      }
    >
      {active ? <Square className={iconClass} /> : <Volume2 className={iconClass} />}
      {active ? 'Parar' : label}
    </button>
  );
}
