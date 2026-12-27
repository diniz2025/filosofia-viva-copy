import React, { useEffect, useRef, useState } from 'react';
import { Headphones, Music, Volume2, Play, Square } from 'lucide-react';
import {
  speak, stopSpeaking, onSpeechChange, speechSupported,
  playMusic, pauseMusic, setMusicEnabled, setMusicVolume, getMusicVolume, getMusic, musicPreferred,
} from '@/lib/audio';

// "Modo audio": narra a lista de textos e oferece trilha ambiente opcional.
// Usado apenas na Reflexao e nas Citacoes, para nao poluir o resto do site.
export default function AudioModeBar({ items = [], title = 'Modo áudio' }) {
  const [music, setMusic] = useState(false);
  const [vol, setVol] = useState(0.35);
  const [playingAll, setPlayingAll] = useState(false);
  const idxRef = useRef(-1);
  const cancelRef = useRef(false);
  const supported = speechSupported();

  useEffect(() => {
    setVol(getMusicVolume());
    const m = getMusic();
    const onPlay = () => setMusic(true);
    const onPause = () => setMusic(false);
    if (m) {
      m.addEventListener('play', onPlay);
      m.addEventListener('pause', onPause);
      setMusic(!m.paused);
      if (musicPreferred() && m.paused) playMusic();
    }
    return () => {
      if (m) {
        m.removeEventListener('play', onPlay);
        m.removeEventListener('pause', onPause);
      }
      cancelRef.current = true;
      stopSpeaking();
      pauseMusic();
    };
  }, []);

  const toggleMusic = () => {
    setMusicEnabled(!music);
  };

  const changeVol = (e) => {
    const v = Number(e.target.value);
    setVol(v);
    setMusicVolume(v);
  };

  const stopAll = () => {
    cancelRef.current = true;
    stopSpeaking();
    idxRef.current = -1;
    setPlayingAll(false);
  };

  const narrateAll = () => {
    if (playingAll) { stopAll(); return; }
    const list = (items || []).filter((i) => i && i.text);
    if (!list.length) return;
    cancelRef.current = false;
    idxRef.current = 0;
    setPlayingAll(true);
    const next = () => {
      if (cancelRef.current) return;
      const i = idxRef.current;
      if (i >= list.length) { setPlayingAll(false); return; }
      idxRef.current = i + 1;
      speak(list[i].text, { onEnd: () => { if (!cancelRef.current) setTimeout(next, 300); } });
    };
    next();
  };

  const hasText = supported && (items || []).some((i) => i && i.text);

  return (
    <div className="clay-card bg-white/50 p-4 flex flex-wrap items-center gap-3 justify-center">
      <span className="text-sm font-bold text-gray-700 flex items-center gap-2">
        <Headphones className="w-4 h-4 text-[#A888B5]" />
        {title}
      </span>

      {hasText && (
        <button
          type="button"
          onClick={narrateAll}
          className="clay-button inline-flex items-center gap-2 px-4 py-2 rounded-[12px] text-sm font-semibold bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white hover:scale-105 transition-transform"
        >
          {playingAll ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {playingAll ? 'Parar narração' : 'Ouvir tudo'}
        </button>
      )}

      <button
        type="button"
        onClick={toggleMusic}
        className={`clay-button inline-flex items-center gap-2 px-4 py-2 rounded-[12px] text-sm font-semibold hover:scale-105 transition-transform ${
          music ? 'bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white' : 'bg-white/70 text-gray-700'
        }`}
      >
        {music ? <Volume2 className="w-4 h-4" /> : <Music className="w-4 h-4" />}
        {music ? 'Música ligada' : 'Música desligada'}
      </button>

      {music && (
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={vol}
          onChange={changeVol}
          aria-label="Volume da música"
          className="w-32 accent-[#A888B5]"
        />
      )}
    </div>
  );
}
