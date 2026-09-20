import React from 'react';
import { motion } from 'framer-motion';

const schools = [
  {
    name: 'Estoicismo',
    description: 'Controle emocional e virtude através da razão',
    color: 'from-[#E0BBE4]/40 to-[#D4A5D8]/40',
    philosophers: ['Marco Aurélio', 'Séneca', 'Epicteto']
  },
  {
    name: 'Existencialismo',
    description: 'A existência precede a essência, liberdade e responsabilidade',
    color: 'from-[#A7C7E7]/40 to-[#89CFF0]/40',
    philosophers: ['Sartre', 'Camus', 'Kierkegaard']
  },
  {
    name: 'Racionalismo',
    description: 'O conhecimento deriva da razão',
    color: 'from-[#B4E7CE]/40 to-[#9FD8C3]/40',
    philosophers: ['Descartes', 'Spinoza', 'Leibniz']
  },
  {
    name: 'Empirismo',
    description: 'O conhecimento vem da experiência sensorial',
    color: 'from-[#FFD1DC]/40 to-[#FFC0CB]/40',
    philosophers: ['Locke', 'Hume', 'Berkeley']
  }
];

export default function SchoolCard({ onSelect }) {
  return (
    <div className="grid sm:grid-cols-2 gap-6">
      {schools.map((school, idx) => (
        <motion.div
          key={school.name}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          onClick={() => onSelect && onSelect(school.philosophers[0])}
          className={`clay-card bg-gradient-to-br ${school.color} p-6 cursor-pointer hover:scale-[1.02] transition-transform`}
        >
          <h3 className="text-2xl font-bold text-gray-800 mb-2">{school.name}</h3>
          <p className="text-gray-700 mb-4">{school.description}</p>
          <div className="flex flex-wrap gap-2">
            {school.philosophers.map(phil => (
              <span key={phil} className="clay-tag px-3 py-1 bg-white/50 text-sm text-gray-700 rounded-[12px]">
                {phil}
              </span>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}