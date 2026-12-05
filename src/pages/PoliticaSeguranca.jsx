import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import PolicySection from '@/components/security/PolicySection';
import { POLICY_SECTIONS } from '@/components/security/policySections';

export default function PoliticaSeguranca() {
  useEffect(() => {
    document.title = 'Política de Segurança | Filosofia Viva';
  }, []);

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="max-w-3xl mx-auto space-y-8">
        <Link
          to="/"
          className="clay-pill inline-flex items-center gap-2 px-4 py-2 bg-white/60 text-gray-700 rounded-[16px] hover:scale-105 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Link>

        <header className="clay-card bg-white/70 p-8 text-center space-y-3">
          <ShieldCheck className="w-10 h-10 text-[#c85a3a] mx-auto" />
          <h1 className="text-3xl font-bold text-gray-800">Política de Segurança</h1>
          <p className="text-gray-600">
            Direitos autorais, copyright, proteção de dados pessoais (LGPD) e boas práticas de segurança do Filosofia Viva.
          </p>
          <p className="text-xs text-gray-500">Última atualização: dezembro de 2026</p>
        </header>

        {POLICY_SECTIONS.map((section) => (
          <PolicySection key={section.title} section={section} />
        ))}
      </div>
    </div>
  );
}