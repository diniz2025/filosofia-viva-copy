import React, { useState } from 'react';
import { Search } from 'lucide-react';

export default function SearchBar({ onSearch, isLoading }) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSearch(query.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="relative clay-card p-2">
        <div className="flex items-center gap-3 bg-white/40 rounded-[18px] px-6 py-4 clay-inset">
          <Search className="w-6 h-6 text-[#A888B5]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busque um filósofo... (Ex: Sócrates, Kant, Nietzsche)"
            className="flex-1 bg-transparent text-lg text-gray-800 placeholder-[#A888B5]/60 focus:outline-none"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading}
            className="clay-button px-8 py-3 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white font-semibold rounded-[16px] hover:scale-105 transition-transform duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Buscando...' : 'Buscar'}
          </button>
        </div>
      </div>
    </form>
  );
}