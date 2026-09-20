import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Shield, ArrowLeft, Lock, FileText, Eye } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Privacy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5EFE6] via-[#E5D4C1] to-[#D9C4A8] relative overflow-hidden">
      <div className="fixed top-20 left-10 w-64 h-64 bg-[#D97638]/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="fixed bottom-20 right-10 w-80 h-80 bg-[#8B956D]/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>

      <div className="relative z-10 px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          <button
            onClick={() => navigate(createPageUrl('Home'))}
            className="clay-pill px-4 py-2 bg-white/60 text-gray-700 rounded-[16px] hover:scale-105 transition-all mb-8 inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>

          <div className="clay-card bg-gradient-to-br from-white/60 to-white/40 p-8 mb-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="clay-icon bg-gradient-to-br from-[#4A7C7E] to-[#5B7C99]">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-800">Privacidade & Termos</h1>
                <p className="text-gray-600">Última atualização: 13 de dezembro de 2025</p>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="clay-card bg-gradient-to-br from-[#D97638]/20 to-[#C85A3A]/20 p-8 mb-8">
            <div className="flex items-start gap-4">
              <FileText className="w-6 h-6 text-[#C85A3A] flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">© Direitos Autorais</h2>
                <p className="text-gray-700 mb-4">
                  <strong>© {new Date().getFullYear()} Filosofia App. Todos os direitos reservados.</strong>
                </p>
                <p className="text-gray-700 mb-4">
                  Todo o conteúdo deste site, incluindo mas não limitado a textos, gráficos, logos, ícones, imagens, 
                  clipes de áudio, downloads digitais, compilações de dados e software, é propriedade exclusiva do 
                  desenvolvedor ou de seus fornecedores de conteúdo e está protegido pelas leis brasileiras e 
                  internacionais de direitos autorais.
                </p>
                <div className="clay-card bg-white/50 p-4 rounded-[14px]">
                  <p className="text-sm text-gray-600">
                    <strong>Proibido:</strong> Copiar, reproduzir, distribuir, transmitir, exibir, vender, licenciar 
                    ou explorar qualquer conteúdo sem autorização prévia por escrito.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* LGPD */}
          <div className="clay-card bg-gradient-to-br from-[#8B956D]/20 to-[#7A9B7F]/20 p-8 mb-8">
            <div className="flex items-start gap-4">
              <Lock className="w-6 h-6 text-[#7A9B7F] flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">LGPD - Lei Geral de Proteção de Dados</h2>
                
                <h3 className="font-bold text-gray-800 mb-2 mt-4">1. Dados Coletados</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2 mb-4">
                  <li>Nome e e-mail para autenticação</li>
                  <li>Histórico de interações com filósofos e conceitos</li>
                  <li>Citações salvas e caminhos de aprendizado criados</li>
                  <li>Progresso em quizzes e debates</li>
                </ul>

                <h3 className="font-bold text-gray-800 mb-2 mt-4">2. Finalidade do Tratamento</h3>
                <p className="text-gray-700 mb-4">
                  Utilizamos seus dados exclusivamente para personalizar sua experiência de aprendizado filosófico, 
                  oferecer recomendações personalizadas e melhorar nossos serviços educacionais.
                </p>

                <h3 className="font-bold text-gray-800 mb-2 mt-4">3. Seus Direitos (Art. 18 LGPD)</h3>
                <div className="grid md:grid-cols-2 gap-3 mb-4">
                  <div className="clay-card bg-white/50 p-3 rounded-[12px]">
                    <p className="text-sm font-semibold text-gray-800">✓ Acesso aos dados</p>
                  </div>
                  <div className="clay-card bg-white/50 p-3 rounded-[12px]">
                    <p className="text-sm font-semibold text-gray-800">✓ Correção de dados</p>
                  </div>
                  <div className="clay-card bg-white/50 p-3 rounded-[12px]">
                    <p className="text-sm font-semibold text-gray-800">✓ Exclusão de dados</p>
                  </div>
                  <div className="clay-card bg-white/50 p-3 rounded-[12px]">
                    <p className="text-sm font-semibold text-gray-800">✓ Portabilidade</p>
                  </div>
                </div>

                <h3 className="font-bold text-gray-800 mb-2 mt-4">4. Compartilhamento de Dados</h3>
                <p className="text-gray-700 mb-4">
                  <strong>Não compartilhamos</strong> seus dados pessoais com terceiros para fins comerciais. 
                  Dados são processados apenas por serviços de IA necessários para o funcionamento da plataforma.
                </p>

                <h3 className="font-bold text-gray-800 mb-2 mt-4">5. Segurança</h3>
                <p className="text-gray-700 mb-4">
                  Implementamos medidas técnicas e organizacionais para proteger seus dados contra acesso não autorizado, 
                  perda, destruição ou alteração.
                </p>

                <div className="clay-card bg-[#D97638]/20 p-4 rounded-[14px] mt-4">
                  <p className="text-sm text-gray-700">
                    <strong>Encarregado de Dados:</strong> Para exercer seus direitos ou tirar dúvidas sobre o 
                    tratamento de dados, entre em contato através das configurações da sua conta.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Termos de Uso */}
          <div className="clay-card bg-gradient-to-br from-[#4A7C7E]/20 to-[#5B7C99]/20 p-8 mb-8">
            <div className="flex items-start gap-4">
              <Eye className="w-6 h-6 text-[#4A7C7E] flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Termos de Uso</h2>
                
                <h3 className="font-bold text-gray-800 mb-2 mt-4">1. Aceitação dos Termos</h3>
                <p className="text-gray-700 mb-4">
                  Ao acessar e usar este site, você concorda com estes termos de uso e todas as leis e regulamentos aplicáveis.
                </p>

                <h3 className="font-bold text-gray-800 mb-2 mt-4">2. Uso Permitido</h3>
                <p className="text-gray-700 mb-4">
                  Este site é destinado exclusivamente para fins educacionais e de pesquisa filosófica. 
                  Você pode usar o conteúdo gerado pela IA para estudo pessoal.
                </p>

                <h3 className="font-bold text-gray-800 mb-2 mt-4">3. Limitações</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2 mb-4">
                  <li>Não usar para fins comerciais sem autorização</li>
                  <li>Não tentar hackear ou comprometer a segurança</li>
                  <li>Não publicar conteúdo ofensivo ou ilegal</li>
                  <li>Não criar múltiplas contas falsas</li>
                </ul>

                <h3 className="font-bold text-gray-800 mb-2 mt-4">4. Isenção de Responsabilidade</h3>
                <p className="text-gray-700 mb-4">
                  O conteúdo filosófico é fornecido "como está" para fins educacionais. Não garantimos a precisão 
                  absoluta de todas as informações geradas por IA. Recomendamos sempre consultar fontes acadêmicas primárias.
                </p>

                <h3 className="font-bold text-gray-800 mb-2 mt-4">5. Modificações</h3>
                <p className="text-gray-700">
                  Reservamos o direito de modificar estes termos a qualquer momento. Usuários serão notificados 
                  de mudanças significativas.
                </p>
              </div>
            </div>
          </div>

          {/* Cookies */}
          <div className="clay-card bg-gradient-to-br from-[#D9A441]/20 to-[#8B6F47]/20 p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">🍪 Política de Cookies</h2>
            <p className="text-gray-700 mb-4">
              Utilizamos cookies essenciais para autenticação e preferências do usuário. Não utilizamos cookies 
              de rastreamento para publicidade.
            </p>
            <div className="clay-card bg-white/50 p-4 rounded-[14px]">
              <p className="text-sm text-gray-600">
                <strong>Cookies Usados:</strong> Sessão de login, preferências de idioma, progresso de aprendizado.
              </p>
            </div>
          </div>

          {/* Footer Info */}
          <div className="text-center mt-8 text-sm text-gray-600">
            <p>Para dúvidas sobre privacidade, direitos autorais ou termos de uso,</p>
            <p>entre em contato através das configurações da sua conta.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}