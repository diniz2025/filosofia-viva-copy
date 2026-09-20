import React, { useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronDown, ChevronRight, Lightbulb, BookOpen, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function groupByMonth(items) {
  const map = {};
  items.forEach(item => {
    const date = item.created_date ? parseISO(item.created_date) : null;
    if (!date) return;
    const key = format(date, 'yyyy-MM');
    if (!map[key]) map[key] = [];
    map[key].push(item);
  });
  return map;
}

export default function MonthlyEvolution({ concepts = [], quotes = [] }) {
  const [expandedMonths, setExpandedMonths] = useState({});

  const months = useMemo(() => {
    const conceptsByMonth = groupByMonth(concepts);
    const quotesByMonth = groupByMonth(quotes);
    const allKeys = new Set([...Object.keys(conceptsByMonth), ...Object.keys(quotesByMonth)]);
    return Array.from(allKeys)
      .sort((a, b) => b.localeCompare(a))
      .map(key => ({
        key,
        label: format(parseISO(`${key}-01`), 'MMMM yyyy', { locale: ptBR }),
        concepts: conceptsByMonth[key] || [],
        quotes: quotesByMonth[key] || [],
      }));
  }, [concepts, quotes]);

  const toggleMonth = (key) => {
    setExpandedMonths(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (months.length === 0) {
    return (
      <div className="clay-card bg-white/40 p-12 text-center">
        <TrendingUp className="w-14 h-14 text-gray-400 mx-auto mb-4 opacity-50" />
        <p className="text-gray-500 text-lg">Nenhuma atividade registrada ainda.</p>
        <p className="text-gray-400 text-sm mt-2">Salve conceitos e citações para ver sua evolução aqui.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="clay-card bg-gradient-to-r from-[#B4E7CE]/30 to-[#A7C7E7]/30 p-5 flex flex-wrap gap-6 items-center justify-center mb-6">
        <div className="flex items-center gap-3">
          <Lightbulb className="w-6 h-6 text-[#7A9B7F]" />
          <span className="font-bold text-gray-800 text-lg">{concepts.length}</span>
          <span className="text-gray-600">conceitos no total</span>
        </div>
        <div className="w-px h-6 bg-gray-300 hidden md:block" />
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 text-[#D97373]" />
          <span className="font-bold text-gray-800 text-lg">{quotes.length}</span>
          <span className="text-gray-600">citações no total</span>
        </div>
        <div className="w-px h-6 bg-gray-300 hidden md:block" />
        <div className="flex items-center gap-3">
          <TrendingUp className="w-6 h-6 text-[#5B7C99]" />
          <span className="font-bold text-gray-800 text-lg">{months.length}</span>
          <span className="text-gray-600">{months.length === 1 ? 'mês ativo' : 'meses ativos'}</span>
        </div>
      </div>

      {months.map((month, idx) => {
        const isOpen = expandedMonths[month.key] ?? idx === 0;
        const total = month.concepts.length + month.quotes.length;
        return (
          <motion.div
            key={month.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="clay-card bg-white/50 overflow-hidden"
          >
            {/* Month header */}
            <button
              onClick={() => toggleMonth(month.key)}
              className="w-full flex items-center justify-between p-5 hover:bg-white/30 transition-colors"
            >
              <div className="flex items-center gap-4">
                {isOpen
                  ? <ChevronDown className="w-5 h-5 text-gray-500" />
                  : <ChevronRight className="w-5 h-5 text-gray-500" />}
                <span className="font-bold text-gray-800 text-lg capitalize">{month.label}</span>
                <span className="clay-tag px-3 py-1 bg-gradient-to-r from-[#E0BBE4]/40 to-[#A7C7E7]/40 rounded-full text-xs font-semibold text-gray-700">
                  {total} {total === 1 ? 'item' : 'itens'}
                </span>
              </div>
              <div className="flex gap-4 text-sm text-gray-500">
                {month.concepts.length > 0 && (
                  <span className="flex items-center gap-1">
                    <Lightbulb className="w-4 h-4 text-[#7A9B7F]" />
                    {month.concepts.length} conceito{month.concepts.length > 1 ? 's' : ''}
                  </span>
                )}
                {month.quotes.length > 0 && (
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4 text-[#D97373]" />
                    {month.quotes.length} citaç{month.quotes.length > 1 ? 'ões' : 'ão'}
                  </span>
                )}
              </div>
            </button>

            {/* Month content */}
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-5 space-y-4">
                    {month.concepts.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-[#7A9B7F] uppercase tracking-wide mb-3 flex items-center gap-2">
                          <Lightbulb className="w-4 h-4" /> Conceitos Aprendidos
                        </h4>
                        <div className="grid md:grid-cols-2 gap-2">
                          {month.concepts.map(c => (
                            <div key={c.id} className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-white/40 p-3 rounded-[12px]">
                              <p className="font-semibold text-gray-800 text-sm">{c.concept_name}</p>
                              {c.key_insights && (
                                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{c.key_insights}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {month.quotes.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-[#D97373] uppercase tracking-wide mb-3 flex items-center gap-2">
                          <BookOpen className="w-4 h-4" /> Citações Salvas
                        </h4>
                        <div className="space-y-2">
                          {month.quotes.map(q => (
                            <div key={q.id} className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-white/40 p-3 rounded-[12px]">
                              <p className="text-sm text-gray-700 italic line-clamp-2">"{q.text}"</p>
                              <p className="text-xs text-gray-500 mt-1 font-semibold">— {q.philosopher}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}