import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Heart, Trash2, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AudioModeBar from '@/components/audio/AudioModeBar';

const categories = [
  'todos',
  'ética',
  'metafísica',
  'epistemologia',
  'política',
  'estética',
  'lógica',
  'outros'
];

export default function SavedQuotes() {
  const [filterCategory, setFilterCategory] = useState('todos');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const queryClient = useQueryClient();

  const { data: quotes, isLoading } = useQuery({
    queryKey: ['quotes'],
    queryFn: () => base44.entities.Quote.list('-created_date'),
    initialData: []
  });

  const toggleFavoriteMutation = useMutation({
    mutationFn: ({ id, isFavorite }) => 
      base44.entities.Quote.update(id, { is_favorite: !isFavorite }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
    }
  });

  const deleteQuoteMutation = useMutation({
    mutationFn: (id) => base44.entities.Quote.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
    }
  });

  const filteredQuotes = quotes.filter(quote => {
    const categoryMatch = filterCategory === 'todos' || quote.category === filterCategory;
    const favoriteMatch = !showFavoritesOnly || quote.is_favorite;
    return categoryMatch && favoriteMatch;
  });

  const handleToggleFavorite = (quote) => {
    toggleFavoriteMutation.mutate({ id: quote.id, isFavorite: quote.is_favorite });
  };

  const handleDelete = (id) => {
    if (confirm('Tem certeza que deseja excluir esta citação?')) {
      deleteQuoteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="clay-loader mx-auto"></div>
        <p className="text-gray-600 mt-4">Carregando citações...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="clay-card bg-white/40 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Filter className="w-5 h-5 text-[#A888B5]" />
          <h3 className="text-xl font-bold text-gray-800">Filtros</h3>
        </div>
        
        <div className="flex flex-wrap gap-3 mb-4">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setFilterCategory(category)}
              className={`clay-tag px-4 py-2 rounded-[14px] font-medium transition-all ${
                filterCategory === category
                  ? 'bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white'
                  : 'bg-white/60 text-gray-700 hover:scale-105'
              }`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
          className={`clay-pill px-5 py-2 rounded-[16px] font-medium transition-all flex items-center gap-2 ${
            showFavoritesOnly
              ? 'bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4] text-white'
              : 'bg-white/60 text-gray-700'
          }`}
        >
          <Heart className={`w-4 h-4 ${showFavoritesOnly ? 'fill-white' : ''}`} />
          Apenas Favoritos
        </button>
      </div>

      {/* Quote Count */}
      <div className="text-center">
        <p className="text-gray-600">
          Mostrando <span className="font-bold text-[#D4A5D8]">{filteredQuotes.length}</span> citação(ões)
        </p>
      </div>

      {filteredQuotes.length > 0 && (
        <AudioModeBar
          items={filteredQuotes.map((q) => ({ text: `"${q.text}" — ${q.philosopher}` }))}
        />
      )}

      {/* Quotes Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        <AnimatePresence>
          {filteredQuotes.map((quote, idx) => (
            <motion.div
              key={quote.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: idx * 0.05 }}
              className="clay-card bg-gradient-to-br from-white/50 to-white/30 p-6 relative group"
            >
              {/* Category Badge */}
              <div className="absolute top-4 right-4">
                <span className="clay-tag px-3 py-1 bg-gradient-to-r from-[#B4E7CE]/40 to-[#A7C7E7]/40 text-xs text-gray-700 rounded-[10px] font-medium">
                  {quote.category || 'outros'}
                </span>
              </div>

              {/* Quote Content */}
              <div className="mb-6 mt-4">
                <blockquote className="text-lg font-medium text-gray-800 italic leading-relaxed mb-3">
                  "{quote.text}"
                </blockquote>
                <p className="text-[#A888B5] font-semibold">— {quote.philosopher}</p>
              </div>

              {/* Actions */}
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => handleToggleFavorite(quote)}
                  className={`clay-icon-small rounded-[12px] hover:scale-110 transition-transform ${
                    quote.is_favorite
                      ? 'bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4]'
                      : 'bg-white/60'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      quote.is_favorite ? 'fill-white text-white' : 'text-[#A888B5]'
                    }`}
                  />
                </button>
                
                <button
                  onClick={() => handleDelete(quote.id)}
                  className="clay-icon-small bg-white/60 hover:bg-red-100 rounded-[12px] hover:scale-110 transition-all"
                >
                  <Trash2 className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Empty State */}
      {filteredQuotes.length === 0 && (
        <div className="text-center py-12">
          <div className="clay-card bg-gradient-to-br from-white/40 to-white/20 p-12 max-w-md mx-auto">
            <Heart className="w-16 h-16 text-[#A888B5] opacity-30 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">
              {showFavoritesOnly
                ? 'Nenhuma citação favorita encontrada'
                : 'Nenhuma citação salva ainda'}
            </p>
            <p className="text-gray-500 text-sm mt-2">
              Gere ou salve citações para vê-las aqui
            </p>
          </div>
        </div>
      )}
    </div>
  );
}