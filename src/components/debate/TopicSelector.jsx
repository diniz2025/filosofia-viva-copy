import React, { useState } from 'react';
import { MessageSquare, Plus } from 'lucide-react';

const suggestedTopics = [
  'A existência de Deus',
  'Livre-arbítrio vs. Determinismo',
  'A natureza da realidade',
  'O que é a verdade?',
  'Ética e moralidade',
  'O significado da vida',
  'Justiça social',
  'A mente e o corpo',
  'O conhecimento é possível?',
  'Arte e beleza',
  'Felicidade e bem-estar',
  'Morte e mortalidade'
];

export default function TopicSelector({ topic, onTopicChange, onCustomTopic }) {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customTopic, setCustomTopic] = useState('');

  const handleCustomSubmit = () => {
    if (customTopic.trim()) {
      onCustomTopic(customTopic.trim());
      setCustomTopic('');
      setShowCustomInput(false);
    }
  };

  return (
    <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#A7C7E7]/20 p-6">
      <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <MessageSquare className="w-6 h-6 text-[#9FD8C3]" />
        Escolha o Tema do Debate
      </h3>

      <div className="flex flex-wrap gap-3 mb-4">
        {suggestedTopics.map(suggestedTopic => (
          <button
            key={suggestedTopic}
            onClick={() => onTopicChange(suggestedTopic)}
            className={`clay-tag px-4 py-2 rounded-[14px] font-medium transition-all hover:scale-105 ${
              topic === suggestedTopic
                ? 'bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white'
                : 'bg-white/60 text-gray-700'
            }`}
          >
            {suggestedTopic}
          </button>
        ))}
      </div>

      {!showCustomInput ? (
        <button
          onClick={() => setShowCustomInput(true)}
          className="clay-pill px-5 py-2 bg-white/60 text-gray-700 rounded-[14px] hover:scale-105 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Tema Personalizado
        </button>
      ) : (
        <div className="flex gap-3">
          <input
            type="text"
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleCustomSubmit()}
            placeholder="Digite seu tema..."
            className="flex-1 clay-inset bg-white/60 px-4 py-2 rounded-[14px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#B4E7CE]/50"
            autoFocus
          />
          <button
            onClick={handleCustomSubmit}
            className="clay-button px-6 py-2 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white rounded-[14px] hover:scale-105 transition-transform font-semibold"
          >
            Adicionar
          </button>
          <button
            onClick={() => setShowCustomInput(false)}
            className="clay-pill px-4 py-2 bg-white/60 text-gray-700 rounded-[14px] hover:scale-105 transition-all"
          >
            Cancelar
          </button>
        </div>
      )}
    </div>
  );
}