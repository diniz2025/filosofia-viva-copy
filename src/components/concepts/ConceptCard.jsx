import React from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, ArrowRight } from 'lucide-react';

const popularConcepts = [
  {
    title: 'Alegoria da Caverna',
    philosopher: 'Platão',
    description: 'Metáfora sobre a natureza da realidade e do conhecimento',
    color: 'from-[#E0BBE4]/30 to-[#D4A5D8]/30',
    icon: '🏛️'
  },
  {
    title: 'Eterno Retorno',
    philosopher: 'Nietzsche',
    description: 'A ideia de que o universo se repete infinitamente',
    color: 'from-[#A7C7E7]/30 to-[#89CFF0]/30',
    icon: '♾️'
  },
  {
    title: 'Cogito Ergo Sum',
    philosopher: 'Descartes',
    description: 'Penso, logo existo - fundamento do conhecimento',
    color: 'from-[#B4E7CE]/30 to-[#9FD8C3]/30',
    icon: '🤔'
  },
  {
    title: 'Imperativo Categórico',
    philosopher: 'Kant',
    description: 'Princípio universal da moralidade',
    color: 'from-[#FFD1DC]/30 to-[#FFC0CB]/30',
    icon: '⚖️'
  },
  {
    title: 'Vontade de Potência',
    philosopher: 'Nietzsche',
    description: 'Força motriz fundamental da existência humana',
    color: 'from-[#E0BBE4]/30 to-[#A7C7E7]/30',
    icon: '⚡'
  },
  {
    title: 'Má-Fé',
    philosopher: 'Sartre',
    description: 'Auto-engano sobre nossa própria liberdade',
    color: 'from-[#FFD1DC]/30 to-[#E0BBE4]/30',
    icon: '🎭'
  },
  {
    title: 'O Absurdo',
    philosopher: 'Camus',
    description: 'Conflito entre busca humana por sentido e um universo silencioso',
    color: 'from-[#A7C7E7]/30 to-[#B4E7CE]/30',
    icon: '🌊'
  },
  {
    title: 'Dialética',
    philosopher: 'Hegel',
    description: 'Processo de desenvolvimento através de tese, antítese e síntese',
    color: 'from-[#B4E7CE]/30 to-[#A7C7E7]/30',
    icon: '🔄'
  }
];

export default function ConceptCard({ onConceptSelect }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {popularConcepts.map((concept, idx) => (
        <motion.button
          key={concept.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
          onClick={() => onConceptSelect(concept.title)}
          className={`clay-card bg-gradient-to-br ${concept.color} p-6 text-left hover:scale-[1.02] transition-transform group`}
        >
          <div className="text-4xl mb-3">{concept.icon}</div>
          <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-[#D4A5D8] transition-colors">
            {concept.title}
          </h3>
          <p className="text-sm text-[#A888B5] font-semibold mb-2">{concept.philosopher}</p>
          <p className="text-sm text-gray-600 mb-3">{concept.description}</p>
          <div className="flex items-center gap-2 text-[#A888B5] group-hover:gap-3 transition-all">
            <span className="text-xs font-semibold">Explorar</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </motion.button>
      ))}
    </div>
  );
}