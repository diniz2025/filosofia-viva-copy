import React from 'react';
import NarrationButton from '@/components/audio/NarrationButton';

export default function ReflectionCard({ reflection }) {
  return (
    <div className="bg-white/70 rounded-[20px] p-6 shadow-sm space-y-4">
      <p className="text-xs text-gray-500">
        {new Date(reflection.created_date).toLocaleDateString('pt-BR')}
      </p>
      <blockquote className="text-gray-800 italic">"{reflection.quote_text}"</blockquote>
      <p className="text-sm font-semibold text-[#c85a3a]">{reflection.philosopher}</p>
      {reflection.question ? (
        <div className="border-t border-gray-200 pt-4">
          <p className="text-sm text-gray-700 whitespace-pre-line">{reflection.question}</p>
        </div>
      ) : (
        <p className="text-xs text-gray-500">A pergunta de reflexão chega cerca de duas horas depois.</p>
      )}
      <div className="pt-1">
        <NarrationButton
          text={`"${reflection.quote_text}" — ${reflection.philosopher}. ${reflection.question || ''}`}
        />
      </div>
    </div>
  );
}