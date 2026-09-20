import React from 'react';
import { Users, Shuffle } from 'lucide-react';
import { motion } from 'framer-motion';
import ArgumentationStyleSelector from './ArgumentationStyleSelector';

const famousPhilosophers = [
  'Sócrates', 'Platão', 'Aristóteles', 'Sêneca', 'Marco Aurélio',
  'Santo Agostinho', 'São Tomás de Aquino', 'Descartes', 'Spinoza',
  'Locke', 'Hume', 'Kant', 'Hegel', 'Schopenhauer', 'Kierkegaard',
  'Mill', 'Marx', 'Nietzsche', 'Sartre', 'Camus', 'Foucault', 'Rawls'
];

export default function PhilosopherSelector({ 
  philosopher1, 
  philosopher2, 
  onPhilosopher1Change, 
  onPhilosopher2Change,
  onRandomize,
  style1,
  style2,
  onStyle1Change,
  onStyle2Change
}) {
  return (
    <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#FFD1DC]/20 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Users className="w-6 h-6 text-[#D4A5D8]" />
          Escolha os Debatedores
        </h3>
        <button
          onClick={onRandomize}
          className="clay-pill px-4 py-2 bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white rounded-[14px] hover:scale-105 transition-transform flex items-center gap-2"
        >
          <Shuffle className="w-4 h-4" />
          Aleatório
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Philosopher 1 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Filósofo 1
            </label>
            <select
              value={philosopher1}
              onChange={(e) => onPhilosopher1Change(e.target.value)}
              className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[16px] text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#E0BBE4]/50"
            >
              <option value="">Selecione um filósofo</option>
              {famousPhilosophers.map(phil => (
                <option key={phil} value={phil}>{phil}</option>
              ))}
            </select>
          </div>

          {philosopher1 && (
            <ArgumentationStyleSelector
              philosopher={philosopher1}
              selectedStyle={style1}
              onStyleChange={onStyle1Change}
            />
          )}
        </motion.div>

        {/* VS Badge */}
        <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          <div className="clay-icon bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4]">
            <span className="text-white font-bold text-xl">VS</span>
          </div>
        </div>

        {/* Philosopher 2 */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Filósofo 2
            </label>
            <select
              value={philosopher2}
              onChange={(e) => onPhilosopher2Change(e.target.value)}
              className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[16px] text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#A7C7E7]/50"
            >
              <option value="">Selecione um filósofo</option>
              {famousPhilosophers.map(phil => (
                <option key={phil} value={phil}>{phil}</option>
              ))}
            </select>
          </div>

          {philosopher2 && (
            <ArgumentationStyleSelector
              philosopher={philosopher2}
              selectedStyle={style2}
              onStyleChange={onStyle2Change}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
}