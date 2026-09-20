import React, { useState } from 'react';
import { Search, Sparkles } from 'lucide-react';

export default function CustomConceptInput({ onConceptSubmit }) {
  const [customConcept, setCustomConcept] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (customConcept.trim()) {
      onConceptSubmit(customConcept.trim());
      setCustomConcept('');
    }
  };

  return (
    <div className="clay-card bg-gradient-to-br from-white/40 to-white/20 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-[#D4A5D8]" />
        <h3 className="text-xl font-bold text-gray-800">Conceito Personalizado</h3>
      </div>
      
      <form onSubmit={handleSubmit} className="flex gap-3">
        <div className="flex-1 clay-inset bg-white/60 rounded-[16px] px-4 py-3 flex items-center gap-3">
          <Search className="w-5 h-5 text-[#A888B5]" />
          <input
            type="text"
            value={customConcept}
            onChange={(e) => setCustomConcept(e.target.value)}
            placeholder="Digite qualquer conceito filosófico..."
            className="flex-1 bg-transparent text-gray-800 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="clay-button px-6 py-3 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white font-semibold rounded-[16px] hover:scale-105 transition-transform"
        >
          Visualizar
        </button>
      </form>
      
      <p className="text-sm text-gray-500 mt-3">
        Exemplos: "O Super-Homem de Nietzsche", "A Teoria das Formas", "O Véu da Ignorância"
      </p>
    </div>
  );
}