import React from 'react';
import { motion } from 'framer-motion';

const eras = [
  { id: 'all', name: 'Todas as Eras', emoji: '🌍' },
  { id: 'ancient', name: 'Antiga', period: 'Até 500 d.C.', emoji: '🏛️' },
  { id: 'medieval', name: 'Medieval', period: '500-1500', emoji: '⛪' },
  { id: 'renaissance', name: 'Renascimento', period: '1300-1600', emoji: '🎨' },
  { id: 'modern', name: 'Moderna', period: '1600-1900', emoji: '📚' },
  { id: 'contemporary', name: 'Contemporânea', period: '1900-Hoje', emoji: '🌐' }
];

export default function EraSelector({ selectedEra, onEraChange }) {
  return (
    <div className="clay-card bg-white/40 p-6 mb-8">
      <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">Selecione uma Era</h3>
      <div className="flex flex-wrap justify-center gap-3">
        {eras.map((era, idx) => (
          <motion.button
            key={era.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => onEraChange(era.id)}
            className={`clay-pill px-5 py-3 rounded-[16px] font-medium transition-all hover:scale-105 ${
              selectedEra === era.id
                ? 'bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white shadow-lg'
                : 'bg-white/60 text-gray-700'
            }`}
          >
            <span className="text-xl mr-2">{era.emoji}</span>
            <div className="inline-block text-left">
              <div className="font-bold">{era.name}</div>
              {era.period && (
                <div className={`text-xs ${selectedEra === era.id ? 'text-white/80' : 'text-gray-500'}`}>
                  {era.period}
                </div>
              )}
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}