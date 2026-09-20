import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SavedEssays() {
  const queryClient = useQueryClient();
  const [expandedId, setExpandedId] = useState(null);

  const { data: essays = [], isLoading } = useQuery({
    queryKey: ['savedEssays'],
    queryFn: () => base44.entities.SavedEssay.list('-created_date'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SavedEssay.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['savedEssays'] }),
  });

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="clay-loader mx-auto mb-4"></div>
        <p className="text-gray-600">Carregando ensaios...</p>
      </div>
    );
  }

  if (essays.length === 0) {
    return (
      <div className="clay-card bg-gradient-to-br from-white/40 to-white/20 p-12 text-center max-w-xl mx-auto">
        <FileText className="w-16 h-16 text-[#A888B5] mx-auto mb-4 opacity-40" />
        <p className="text-gray-600 text-lg">Nenhum ensaio salvo ainda.</p>
        <p className="text-gray-500 text-sm mt-2">Gere um ensaio no Assistente de Pesquisa e salve-o aqui.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {essays.map((essay) => {
        const isExpanded = expandedId === essay.id;
        const body = essay.body ? JSON.parse(essay.body) : [];
        return (
          <motion.div
            key={essay.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="clay-card bg-gradient-to-br from-white/60 to-white/40 p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-800 text-base mb-1 truncate">{essay.title}</h3>
                <p className="text-sm text-gray-500 mb-2">Tema: {essay.topic} · {essay.focus} · {essay.length}</p>
                {essay.abstract && (
                  <p className="text-sm text-gray-600 italic line-clamp-2">{essay.abstract}</p>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => setExpandedId(isExpanded ? null : essay.id)}
                  className="clay-button p-2 bg-white/60 text-gray-700 rounded-[10px] hover:scale-105 transition-all"
                >
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => deleteMutation.mutate(essay.id)}
                  className="clay-button p-2 bg-red-50 text-red-400 rounded-[10px] hover:scale-105 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 pt-4 border-t border-gray-200 space-y-4"
                >
                  {essay.introduction && (
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm mb-2">Introdução</h4>
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{essay.introduction}</p>
                    </div>
                  )}
                  {body.map((para, idx) => (
                    <div key={idx} className="border-l-2 border-[#E0BBE4] pl-3">
                      <h4 className="font-semibold text-gray-800 text-sm mb-1">{para.subtitle}</h4>
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{para.content}</p>
                    </div>
                  ))}
                  {essay.conclusion && (
                    <div className="border-l-2 border-[#B4E7CE] pl-3">
                      <h4 className="font-semibold text-gray-800 text-sm mb-1">Conclusão</h4>
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{essay.conclusion}</p>
                    </div>
                  )}
                  {essay.references && (
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm mb-2">Referências</h4>
                      <ol className="space-y-1">
                        {JSON.parse(essay.references).map((ref, i) => (
                          <li key={i} className="text-xs text-gray-600 flex gap-2">
                            <span className="text-gray-400">{i + 1}.</span>{ref}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}