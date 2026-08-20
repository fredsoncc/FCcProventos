import React, { useState } from 'react';
import {
  ChevronRight,
  Share2,
  Mail,
  ExternalLink,
  Info,
  Star,
  Download,
  Shield,
  FileText,
  FileDown,
  HardDrive,
  Wifi,
  WifiOff,
  Database,
  Trash2,
  RotateCcw,
  AlertTriangle,
  FileCheck2,
  Globe,
  HelpCircle,
  Lock,
  Fingerprint,
  KeyRound,
  ShieldCheck,
  Briefcase,
  Layers,
  Sparkles,
  Sliders,
  CheckCircle2,
  Target
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generatePortfolioReportPDF, generateTaxReportPDF } from '../utils/pdfGenerator';
import { SecurityModal } from './SecurityModal';

export const ConfiguracoesView: React.FC = () => {
  const {
    settings,
    updateSettings,
    portfolios,
    updatePortfolioSettings,
    updatePortfolio,
    dividends,
    portfolio,
    fiis,
    notes,
    isOnline,
    lastSyncTime,
    resetAllData,
    loadDemoData,
    getFormattedCurrency
  } = useApp();

  // Context selection: 'global' or a specific portfolioId
  const [selectedContext, setSelectedContext] = useState<string>('global');

  // Security modal state
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [securityModalPortfolioId, setSecurityModalPortfolioId] = useState<string | undefined>(undefined);

  // Other modals state
  const [showExportModal, setShowExportModal] = useState(false);
  const [showExportSuccess, setShowExportSuccess] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showCacheModal, setShowCacheModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showResetSuccess, setShowResetSuccess] = useState(false);
  const [showDemoSuccess, setShowDemoSuccess] = useState(false);
  const [showPortfolioSuccess, setShowPortfolioSuccess] = useState<string | null>(null);

  const currentSelectedPortfolio = portfolios.find(p => p.id === selectedContext);

  const totalInvested = portfolio.reduce((acc, item) => acc + item.cotas * item.precoMedio, 0);
  const totalCurrentValue = portfolio.reduce((acc, item) => {
    const fii = fiis.find(f => f.ticker === item.ticker);
    const price = fii ? fii.precoAtual : item.precoMedio;
    return acc + item.cotas * price;
  }, 0);
  const totalAccumulated = dividends.reduce((acc, d) => acc + d.total, 0);
  const averageMonthly = totalAccumulated / 8;

  const handleExportJSON = () => {
    const exportContent = {
      exportDate: new Date().toISOString(),
      portfolios,
      portfolio,
      dividends,
      notes,
      settings
    };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(exportContent, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `Proventos_Backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setShowExportModal(false);
    setShowExportSuccess(true);
    setTimeout(() => setShowExportSuccess(false), 3000);
  };

  const handleOpenSecurityFor = (portId?: string) => {
    setSecurityModalPortfolioId(portId);
    setShowSecurityModal(true);
  };

  return (
    <div className="min-h-screen bg-transparent text-slate-100 pb-28 pt-8 px-4 max-w-md mx-auto">
      {/* Section Header */}
      <div className="mb-4 pt-1">
        <h1 className="text-xs font-bold tracking-widest text-slate-400 uppercase">
          CONFIGURAÇÕES & PREFERÊNCIAS
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Personalize as regras globais do app ou configure cada carteira de forma independente
        </p>
      </div>

      {/* Context Selector Bar (Global vs Each Portfolio) */}
      <div className="mb-6">
        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-emerald-400" />
          <span>Configurar Regras Para:</span>
        </label>

        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none no-scrollbar">
          {/* Global Option */}
          <button
            onClick={() => setSelectedContext('global')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex-shrink-0 border ${
              selectedContext === 'global'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-sm shadow-emerald-500/10'
                : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Geral (Aplicativo)</span>
          </button>

          {/* Individual Portfolios */}
          {portfolios.map(p => {
            const isSelected = selectedContext === p.id;
            const hasCustomSettings = Boolean(p.settings && Object.keys(p.settings).length > 0);
            return (
              <button
                key={p.id}
                onClick={() => setSelectedContext(p.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex-shrink-0 border ${
                  isSelected
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800'
                }`}
                style={{
                  borderColor: isSelected ? p.cor || '#10B981' : undefined
                }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: p.cor || '#10B981' }}
                />
                <span className="truncate max-w-[120px]">{p.nome}</span>
                {hasCustomSettings && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Possui regras personalizadas" />
                )}
                {p.settings?.bloqueioSegurancaAtivo && (
                  <Lock className="w-3 h-3 text-amber-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {showPortfolioSuccess && (
        <div className="mb-4 p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{showPortfolioSuccess}</span>
        </div>
      )}

      {currentSelectedPortfolio ? (
        /* 1. PORTFOLIO-SPECIFIC SETTINGS VIEW */
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Portfolio Header Badge */}
          <div
            className="p-4 rounded-2xl border bg-slate-900/80 backdrop-blur-md relative overflow-hidden"
            style={{ borderColor: `${currentSelectedPortfolio.cor || '#10B981'}50` }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                  style={{
                    backgroundColor: `${currentSelectedPortfolio.cor || '#10B981'}25`,
                    color: currentSelectedPortfolio.cor || '#10B981'
                  }}
                >
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <span>{currentSelectedPortfolio.nome}</span>
                    <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {currentSelectedPortfolio.items.length} FIIs
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Personalizações exclusivas para esta carteira
                  </p>
                </div>
              </div>

              {currentSelectedPortfolio.settings && Object.keys(currentSelectedPortfolio.settings).length > 0 && (
                <button
                  onClick={() => {
                    updatePortfolioSettings(currentSelectedPortfolio.id, null);
                    setShowPortfolioSuccess('Configurações da carteira restauradas para o padrão global!');
                    setTimeout(() => setShowPortfolioSuccess(null), 4000);
                  }}
                  className="text-[11px] text-slate-400 hover:text-amber-300 underline font-medium"
                >
                  Restaurar Padrão
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-slate-800/80 bg-slate-900/50 rounded-2xl border border-slate-800/90 p-3 space-y-2">
            {/* A. Usar Previsão de Rendimentos (Portfolio-Level) */}
            <div className="py-3 flex justify-between items-center px-1">
              <div className="pr-4">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-100">Previsão de Rendimentos</p>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    currentSelectedPortfolio.settings?.usarPrevisao !== undefined
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}>
                    {currentSelectedPortfolio.settings?.usarPrevisao !== undefined ? 'Personalizado' : 'Herdado do Geral'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                  Exibe cálculos e estimativas de dividendos antes do anúncio oficial do CVM/Fundos.NET nesta carteira.
                </p>
              </div>
              <button
                onClick={() => {
                  const currentValue = currentSelectedPortfolio.settings?.usarPrevisao !== undefined
                    ? currentSelectedPortfolio.settings.usarPrevisao
                    : settings.usarPrevisao;
                  updatePortfolioSettings(currentSelectedPortfolio.id, {
                    usarPrevisao: !currentValue
                  });
                }}
                className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center flex-shrink-0 ${
                  (currentSelectedPortfolio.settings?.usarPrevisao !== undefined
                    ? currentSelectedPortfolio.settings.usarPrevisao
                    : settings.usarPrevisao)
                    ? 'bg-emerald-500'
                    : 'bg-slate-800'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    (currentSelectedPortfolio.settings?.usarPrevisao !== undefined
                      ? currentSelectedPortfolio.settings.usarPrevisao
                      : settings.usarPrevisao)
                      ? 'translate-x-6'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* B. Modo Privacidade (Portfolio-Level) */}
            <div className="py-3 flex justify-between items-center px-1">
              <div className="pr-4">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-100">Modo Privacidade</p>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    currentSelectedPortfolio.settings?.modoPrivacidade !== undefined
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}>
                    {currentSelectedPortfolio.settings?.modoPrivacidade !== undefined ? 'Personalizado' : 'Herdado do Geral'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                  Oculta valores em R$ e quantidades de cotas ao visualizar esta carteira.
                </p>
              </div>
              <button
                onClick={() => {
                  const currentValue = currentSelectedPortfolio.settings?.modoPrivacidade !== undefined
                    ? currentSelectedPortfolio.settings.modoPrivacidade
                    : settings.modoPrivacidade;
                  updatePortfolioSettings(currentSelectedPortfolio.id, {
                    modoPrivacidade: !currentValue
                  });
                }}
                className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center flex-shrink-0 ${
                  (currentSelectedPortfolio.settings?.modoPrivacidade !== undefined
                    ? currentSelectedPortfolio.settings.modoPrivacidade
                    : settings.modoPrivacidade)
                    ? 'bg-emerald-500'
                    : 'bg-slate-800'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    (currentSelectedPortfolio.settings?.modoPrivacidade !== undefined
                      ? currentSelectedPortfolio.settings.modoPrivacidade
                      : settings.modoPrivacidade)
                      ? 'translate-x-6'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* C. Usar Preço Médio (Portfolio-Level) */}
            <div className="py-3 flex justify-between items-center px-1">
              <div className="pr-4">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-100">Usar Preço Médio</p>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    currentSelectedPortfolio.settings?.usarPrecoMedio !== undefined
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}>
                    {currentSelectedPortfolio.settings?.usarPrecoMedio !== undefined ? 'Personalizado' : 'Herdado do Geral'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                  Exibe o Preço Médio de compra dos ativos nesta carteira.
                </p>
              </div>
              <button
                onClick={() => {
                  const currentValue = currentSelectedPortfolio.settings?.usarPrecoMedio !== undefined
                    ? currentSelectedPortfolio.settings.usarPrecoMedio
                    : settings.usarPrecoMedio;
                  updatePortfolioSettings(currentSelectedPortfolio.id, {
                    usarPrecoMedio: !currentValue
                  });
                }}
                className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center flex-shrink-0 ${
                  (currentSelectedPortfolio.settings?.usarPrecoMedio !== undefined
                    ? currentSelectedPortfolio.settings.usarPrecoMedio
                    : settings.usarPrecoMedio)
                    ? 'bg-emerald-500'
                    : 'bg-slate-800'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    (currentSelectedPortfolio.settings?.usarPrecoMedio !== undefined
                      ? currentSelectedPortfolio.settings.usarPrecoMedio
                      : settings.usarPrecoMedio)
                      ? 'translate-x-6'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* D. Segurança Exclusiva da Carteira (PIN / Biometria) */}
            <div className="py-3 px-1">
              <button
                onClick={() => handleOpenSecurityFor(currentSelectedPortfolio.id)}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 transition"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{
                      backgroundColor: currentSelectedPortfolio.settings?.bloqueioSegurancaAtivo ? 'rgba(245, 158, 11, 0.2)' : 'rgba(100, 116, 139, 0.2)',
                      color: currentSelectedPortfolio.settings?.bloqueioSegurancaAtivo ? '#F59E0B' : '#94A3B8'
                    }}
                  >
                    {currentSelectedPortfolio.settings?.bloqueioSegurancaAtivo ? (
                      <Lock className="w-5 h-5 text-amber-400" />
                    ) : (
                      <ShieldCheck className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-white flex items-center gap-2">
                      <span>Bloqueio Exclusivo da Carteira</span>
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                        currentSelectedPortfolio.settings?.bloqueioSegurancaAtivo
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}>
                        {currentSelectedPortfolio.settings?.bloqueioSegurancaAtivo ? 'PROTEGIDA' : 'LIVRE'}
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {currentSelectedPortfolio.settings?.bloqueioSegurancaAtivo
                        ? 'PIN de 4 dígitos ou biometria exigido para abrir'
                        : 'Toque para exigir PIN de 4 dígitos só nesta carteira'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {/* E. Meta de Renda Mensal */}
            <div className="py-3 px-1">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                  <Target className="w-4 h-4 text-amber-400" />
                  <span>Meta de Renda Passiva Mensal</span>
                </div>
                <span className="text-xs font-bold text-emerald-400">
                  {getFormattedCurrency(currentSelectedPortfolio.objetivoRendaMensal || 0)}/mês
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="50"
                  min="0"
                  value={currentSelectedPortfolio.objetivoRendaMensal || ''}
                  onChange={e => updatePortfolio(currentSelectedPortfolio.id, { objetivoRendaMensal: Number(e.target.value) || 0 })}
                  placeholder="Defina a meta em R$"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 2. GLOBAL APP SETTINGS VIEW */
        <div className="divide-y divide-slate-800 font-normal animate-in fade-in duration-200">
          {/* 1. Sobre */}
          <button
            onClick={() => setShowAboutModal(true)}
            className="w-full py-4 text-left flex justify-between items-center hover:bg-slate-900/50 transition rounded-xl px-1"
          >
            <span className="text-base text-slate-200">Sobre o Aplicativo</span>
            <ChevronRight className="w-5 h-5 text-slate-500" />
          </button>

          {/* 2. Avalie o nosso app */}
          <button
            onClick={() => setShowRatingModal(true)}
            className="w-full py-4 text-left flex justify-between items-center hover:bg-slate-900/50 transition rounded-xl px-1"
          >
            <div>
              <p className="text-base text-slate-200">Avalie o nosso app</p>
              <p className="text-xs text-slate-400 mt-0.5">Sua opinião é valiosa para nós</p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500" />
          </button>

          {/* 3. Segurança e Acesso Geral (PIN ou Biometria) */}
          <button
            onClick={() => handleOpenSecurityFor(undefined)}
            className="w-full py-4 text-left flex justify-between items-center hover:bg-slate-900/60 transition rounded-2xl px-2 my-1 border border-slate-800/80 bg-slate-900/40"
          >
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                settings.bloqueioSegurancaAtivo
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-sm shadow-emerald-500/10'
                  : 'bg-slate-800/60 text-slate-400 border-slate-700/60'
              }`}>
                {settings.bloqueioSegurancaAtivo ? (
                  settings.tipoSeguranca === 'biometria' ? (
                    <Fingerprint className="w-5 h-5" />
                  ) : (
                    <ShieldCheck className="w-5 h-5" />
                  )
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-base font-semibold text-slate-100">Segurança Geral do App</p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    settings.bloqueioSegurancaAtivo
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    {settings.bloqueioSegurancaAtivo
                      ? settings.tipoSeguranca === 'biometria'
                        ? 'BIOMETRIA'
                        : settings.tipoSeguranca === 'pin'
                        ? 'PIN'
                        : 'PIN + BIOMETRIA'
                      : 'DESATIVADO'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {settings.bloqueioSegurancaAtivo
                    ? `Protegido com bloqueio ${settings.tempoBloqueioAuto || 'imediato'}`
                    : 'Bloqueio do aplicativo por PIN ou Biometria'}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
          </button>

          {/* 4. Modo privacidade Geral (Toggle Switch) */}
          <div className="py-4 flex justify-between items-center px-1">
            <div>
              <p className="text-base text-slate-200">Modo privacidade (Padrão Geral)</p>
              <p className="text-xs text-slate-400 mt-0.5">Oculta valores na tela inicial</p>
            </div>
            <button
              onClick={() => updateSettings({ modoPrivacidade: !settings.modoPrivacidade })}
              className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center ${
                settings.modoPrivacidade ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  settings.modoPrivacidade ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* 5. Usar preço médio (Toggle Switch) */}
          <div className="py-4 flex justify-between items-center px-1">
            <div className="pr-4">
              <p className="text-base text-slate-200">Usar preço médio (Padrão Geral)</p>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                Para você que deseja poder inserir o preço médio de suas ações e fundos.
              </p>
            </div>
            <button
              onClick={() => updateSettings({ usarPrecoMedio: !settings.usarPrecoMedio })}
              className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center flex-shrink-0 ${
                settings.usarPrecoMedio ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  settings.usarPrecoMedio ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* 6. Priorizar Proventos Oficiais Fundos.NET (CVM / B3) (Toggle Switch) */}
          <div className="py-4 flex justify-between items-center bg-slate-900/90 -mx-2 px-3 rounded-2xl my-2 border border-slate-800/90 shadow-md">
            <div className="pr-4">
              <div className="flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-emerald-400" />
                <p className="text-base font-semibold text-slate-100">Priorizar Fundos.NET / CVM</p>
              </div>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Consulta comunicados oficiais no <strong className="text-slate-300">Fundos.NET / CVM</strong> como fonte prioritária.
              </p>
            </div>
            <button
              onClick={() => updateSettings({ consultarFundosNetPrioritario: settings.consultarFundosNetPrioritario === false ? true : false })}
              className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center flex-shrink-0 ${
                settings.consultarFundosNetPrioritario !== false ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  settings.consultarFundosNetPrioritario !== false ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* 7. Usar Previsão de Rendimentos Padrão (Toggle Switch) */}
          <div className="py-4 flex justify-between items-center bg-slate-900/90 -mx-2 px-3 rounded-2xl my-2 border border-slate-800/90 shadow-md">
            <div className="pr-4">
              <div className="flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-sky-400" />
                <p className="text-base font-semibold text-slate-100">Usar previsão de rendimentos (Geral)</p>
              </div>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Calcula estimativas antes da publicação oficial pela administradora. Quando desativado, exibe <em>"Ainda não informado"</em> até a CVM publicar.
              </p>
            </div>
            <button
              onClick={() => updateSettings({ usarPrevisao: !settings.usarPrevisao })}
              className={`w-12 h-6 rounded-full transition-colors p-1 flex items-center flex-shrink-0 ${
                settings.usarPrevisao ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  settings.usarPrevisao ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* 8. Armazenamento e Cache Local (Offline) */}
          <button
            onClick={() => setShowCacheModal(true)}
            className="w-full py-4 text-left flex justify-between items-center hover:bg-slate-900/50 transition rounded-xl px-1"
          >
            <div>
              <p className="text-base text-slate-200 flex items-center gap-2">
                <span>Cache Local e Modo Offline</span>
                {isOnline ? (
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Wifi className="w-3 h-3 text-emerald-400" /> Online
                  </span>
                ) : (
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <WifiOff className="w-3 h-3 text-amber-400" /> Offline
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Gerencie a persistência local criptografada para uso offline
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500" />
          </button>

          {/* 9. Exportar rendimentos e relatórios */}
          <button
            onClick={() => setShowExportModal(true)}
            className="w-full py-4 text-left flex justify-between items-center hover:bg-slate-900/50 transition rounded-xl px-1"
          >
            <div>
              <p className="text-base text-slate-200">Exportar rendimentos e PDF</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Gere relatórios em PDF ou backup de dados em JSON
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500" />
          </button>

          {/* 10. Zerar Dados do Aplicativo */}
          <button
            onClick={() => setShowResetModal(true)}
            className="w-full py-4 text-left flex justify-between items-center hover:bg-rose-950/20 transition rounded-xl px-1 group"
          >
            <div>
              <p className="text-base font-semibold text-rose-400 flex items-center gap-1.5">
                <Trash2 className="w-4 h-4 text-rose-400" />
                <span>Zerar todos os dados (Preencher do Zero)</span>
              </p>
              <p className="text-xs text-rose-400/80 mt-0.5">
                Apaga carteiras, proventos e notas para você cadastrar tudo do zero
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-rose-500 group-hover:translate-x-0.5 transition-transform" />
          </button>

          {/* 11. Carregar Dados de Demonstração */}
          <button
            onClick={() => {
              loadDemoData();
              setShowDemoSuccess(true);
              setTimeout(() => setShowDemoSuccess(false), 4000);
            }}
            className="w-full py-4 text-left flex justify-between items-center hover:bg-slate-900/50 transition rounded-xl px-1 group"
          >
            <div>
              <p className="text-base font-medium text-slate-200 flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 text-slate-400" />
                <span>Carregar dados de demonstração</span>
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Preenche com ativos de teste para explorar o aplicativo
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      )}

      {showExportSuccess && (
        <div className="mt-4 p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 text-center font-medium">
          ✅ Dados exportados com sucesso!
        </div>
      )}

      {showResetSuccess && (
        <div className="mt-4 p-3 bg-rose-500/20 border border-rose-500/40 rounded-xl text-xs text-rose-300 text-center font-bold flex items-center justify-center gap-2">
          <Trash2 className="w-4 h-4 text-rose-400" />
          <span>Todos os dados foram zerados com sucesso! Sua carteira está vazia para preenchimento.</span>
        </div>
      )}

      {showDemoSuccess && (
        <div className="mt-4 p-3 bg-sky-500/20 border border-sky-500/40 rounded-xl text-xs text-sky-300 text-center font-bold flex items-center justify-center gap-2">
          <RotateCcw className="w-4 h-4 text-sky-400" />
          <span>Dados de demonstração carregados com sucesso!</span>
        </div>
      )}

      {/* Footer Version Badge */}
      <div className="mt-14 flex items-center justify-center gap-2 text-slate-500 text-sm font-medium">
        <span>Versão 6.2.0</span>
        <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-md tracking-wider uppercase">
          PRO MULTI-CARTEIRA
        </span>
      </div>

      {/* Export Options Modal */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl text-slate-100 space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileDown className="w-5 h-5 text-emerald-400" />
                Opções de Exportação
              </h3>
              <button
                onClick={() => setShowExportModal(false)}
                className="text-slate-400 hover:text-white font-bold bg-slate-800 hover:bg-slate-700 w-7 h-7 rounded-full flex items-center justify-center transition"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Escolha o formato do relatório ou backup desejado para download:
            </p>

            <div className="space-y-2.5">
              {/* Option 1: PDF Carteira & Proventos */}
              <button
                onClick={() => {
                  generatePortfolioReportPDF({
                    portfolio,
                    fiis,
                    dividends,
                    totalInvested,
                    totalCurrentValue,
                    averageMonthly
                  });
                  setShowExportModal(false);
                }}
                className="w-full p-3 bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 hover:border-emerald-500/40 rounded-xl text-left flex items-center gap-3 transition group"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold flex-shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-100 group-hover:text-emerald-300">
                    Relatório de Carteira (PDF)
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Consolidado de posições, patrimônio e extrato de proventos
                  </p>
                </div>
              </button>

              {/* Option 2: PDF Imposto de Renda */}
              <button
                onClick={() => {
                  generateTaxReportPDF({ portfolio, fiis, dividends, notes });
                  setShowExportModal(false);
                }}
                className="w-full p-3 bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 hover:border-sky-500/40 rounded-xl text-left flex items-center gap-3 transition group"
              >
                <div className="w-10 h-10 rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center font-bold flex-shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-100 group-hover:text-sky-300">
                    Informe de I.R. 2026 (PDF)
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Bens e Direitos e Rendimentos Isentos para a Receita
                  </p>
                </div>
              </button>

              {/* Option 3: JSON Backup */}
              <button
                onClick={handleExportJSON}
                className="w-full p-3 bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 rounded-xl text-left flex items-center gap-3 transition"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center font-bold flex-shrink-0">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-100">Backup de Dados (JSON)</p>
                  <p className="text-[10px] text-slate-400">
                    Arquivo bruto com todo o histórico de carteiras e lançamentos
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* About Modal */}
      {showAboutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl text-slate-100 space-y-3 animate-in fade-in zoom-in duration-150">
            <h3 className="text-lg font-bold text-white">Sobre o FII Proventos</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Desenvolvido para investidores de Fundos Imobiliários e Fiagros acompanharem múltiplos portfólios independentes, rendimentos mensais, previsões e informes de I.R. oficiais.
            </p>
            <button
              onClick={() => setShowAboutModal(false)}
              className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 rounded-xl text-xs mt-2 transition"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* Rating Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl text-slate-100 text-center space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex justify-center gap-1 text-amber-400">
              {[1, 2, 3, 4, 5].map(star => (
                <Star key={star} className="w-8 h-8 fill-amber-400" />
              ))}
            </div>
            <h3 className="text-lg font-bold text-white">Obrigado por utilizar nosso app!</h3>
            <p className="text-xs text-slate-400">
              Sua avaliação ajuda a melhorar continuamente os relatórios e funcionalidades de I.R. e rendimentos.
            </p>
            <button
              onClick={() => setShowRatingModal(false)}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-2.5 rounded-xl text-xs transition shadow-md shadow-emerald-500/20"
            >
              Enviar Avaliação 5 Estrelas
            </button>
          </div>
        </div>
      )}

      {/* Cache & Offline Status Modal */}
      {showCacheModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl text-slate-100 space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-400" />
                Cache Local & Offline
              </h3>
              <button
                onClick={() => setShowCacheModal(false)}
                className="text-slate-400 hover:text-white font-bold bg-slate-800 hover:bg-slate-700 w-7 h-7 rounded-full flex items-center justify-center transition"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Conexão Atual:</span>
                <span className={`font-bold ${isOnline ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {isOnline ? 'Online (Internet Conectada)' : 'Offline (Modo Cache Local)'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Carteiras Criadas:</span>
                <span className="font-extrabold text-slate-100">{portfolios.length} carteiras</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Histórico de Proventos:</span>
                <span className="font-extrabold text-slate-100">{dividends.length} lançamentos</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Notas de Corretagem:</span>
                <span className="font-extrabold text-slate-100">{notes.length} notas</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-800">
                <span className="text-slate-400">Última Sincronização Web:</span>
                <span className="font-bold text-slate-200">{lastSyncTime || 'Sincronizado'}</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Os dados são armazenados de forma criptografada no <code className="bg-slate-950 px-1.5 py-0.5 rounded text-emerald-400 border border-slate-800">localStorage</code>. Toda a navegação, consultas de carteira, calculadoras e relatório de I.R. funcionam **100% sem internet**.
            </p>

            <button
              onClick={() => setShowCacheModal(false)}
              className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-xl text-xs transition"
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-rose-900/50 rounded-2xl p-6 w-full max-w-sm shadow-2xl text-slate-100 space-y-4">
            <div className="flex items-center gap-3 text-rose-400 border-b border-slate-800 pb-3">
              <div className="w-10 h-10 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-rose-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Zerar Todos os Dados</h3>
                <p className="text-[11px] text-rose-400 font-semibold">Ação irreversível</p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300 leading-relaxed">
              <p>
                Tem certeza que deseja apagar todos os lançamentos para cadastrar sua carteira do zero? Esta ação irá zerar:
              </p>
              <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[11px]">
                <li>Todas as suas carteiras de ativos</li>
                <li>Todo o histórico de proventos e rendimentos</li>
                <li>Notas de corretagem salvas</li>
                <li>Preferências e configurações personalizadas</li>
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                onClick={() => setShowResetModal(false)}
                className="w-full py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  resetAllData();
                  setShowResetModal(false);
                  setShowResetSuccess(true);
                  setTimeout(() => setShowResetSuccess(false), 4000);
                }}
                className="w-full py-2.5 px-3 bg-rose-600 hover:bg-rose-500 text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-lg shadow-rose-600/30 active:scale-98"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Sim, Zerar Tudo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Security PIN & Biometrics Modal (Global or Scoped to Portfolio) */}
      <SecurityModal
        isOpen={showSecurityModal}
        onClose={() => {
          setShowSecurityModal(false);
          setSecurityModalPortfolioId(undefined);
        }}
        portfolioId={securityModalPortfolioId}
      />
    </div>
  );
};
