import React from 'react';
import { Zap, Shield, Target, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

const styles = [
  {
    id: 'dialectic',
    name: 'Dialético',
    description: 'Questiona e busca síntese através do diálogo',
    icon: Target,
    color: 'from-[#E0BBE4]/30 to-[#D4A5D8]/30'
  },
  {
    id: 'assertive',
    name: 'Assertivo',
    description: 'Afirmações fortes e diretas',
    icon: Zap,
    color: 'from-[#FFD1DC]/30 to-[#FFC0CB]/30'
  },
  {
    id: 'socratic',
    name: 'Socrático',
    description: 'Faz perguntas que levam à reflexão',
    icon: Shield,
    color: 'from-[#A7C7E7]/30 to-[#89CFF0]/30'
  },
  {
    id: 'empathetic',
    name: 'Empático',
    description: 'Compreensivo e considera múltiplas perspectivas',
    icon: Heart,
    color: 'from-[#B4E7CE]/30 to-[#9FD8C3]/30'
  }
];

export default function ArgumentationStyleSelector({ 
  philosopher, 
  selectedStyle, 
  onStyleChange 
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-3">
        Estilo de Argumentação de {philosopher}
      </label>
      <div className="grid grid-cols-2 gap-3">
        {styles.map((style, idx) => {
          const Icon = style.icon;
          return (
            <motion.button
              key={style.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => onStyleChange(style.id)}
              className={`clay-card bg-gradient-to-br ${style.color} p-3 text-left hover:scale-[1.02] transition-all ${
                selectedStyle === style.id ? 'ring-2 ring-[#D4A5D8]' : ''
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className={`clay-icon-small ${selectedStyle === style.id ? 'bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8]' : 'bg-white/60'}`}>
                  <Icon className={`w-4 h-4 ${selectedStyle === style.id ? 'text-white' : 'text-gray-600'}`} />
                </div>
                <span className="font-bold text-gray-800 text-sm">{style.name}</span>
              </div>
              <p className="text-xs text-gray-600">{style.description}</p>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}