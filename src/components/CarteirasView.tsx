import React, { useState } from 'react';
import {
  Layers,
  Plus,
  Wallet,
  Briefcase,
  Landmark,
  TrendingUp,
  ShieldCheck,
  Gem,
  PieChart,
  Edit3,
  Trash2,
  Copy,
  ArrowRightLeft,
  Check,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  FolderPlus,
  X,
  Target,
  Lock,
  Sliders
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Portfolio, PortfolioItem } from '../types';

const COLOR_PRESETS = [
  { name: 'Esmeralda', hex: '#10B981', bgClass: 'bg-emerald-500', textClass: 'text-emerald-400', borderClass: 'border-emerald-500/30' },
  { name: 'Azul', hex: '#3B82F6', bgClass: 'bg-blue-500', textClass: 'text-blue-400', borderClass: 'border-blue-500/30' },
  { name: 'Violeta', hex: '#8B5CF6', bgClass: 'bg-purple-500', textClass: 'text-purple-400', borderClass: 'border-purple-500/30' },
  { name: 'Âmbar', hex: '#F59E0B', bgClass: 'bg-amber-500', textClass: 'text-amber-400', borderClass: 'border-amber-500/30' },
  { name: 'Rosa', hex: '#EC4899', bgClass: 'bg-pink-500', textClass: 'text-pink-400', borderClass: 'border-pink-500/30' },
  { name: 'Ciano', hex: '#06B6D4', bgClass: 'bg-cyan-500', textClass: 'text-cyan-400', borderClass: 'border-cyan-500/30' },
  { name: 'Índigo', hex: '#6366F1', bgClass: 'bg-indigo-500', textClass: 'text-indigo-400', borderClass: 'border-indigo-500/30' }
];

const ICON_PRESETS = [
  { id: 'wallet', label: 'Carteira', Icon: Wallet },
  { id: 'briefcase', label: 'Maleta', Icon: Briefcase },
  { id: 'landmark', label: 'Banco', Icon: Landmark },
  { id: 'trending-up', label: 'Crescimento', Icon: TrendingUp },
  { id: 'shield', label: 'Defensiva', Icon: ShieldCheck },
  { id: 'gem', label: 'Premium', Icon: Gem },
  { id: 'pie-chart', label: 'Diversificada', Icon: PieChart }
];

export const CarteirasView: React.FC = () => {
  const {
    portfolios,
    activePortfolioId,
    setActivePortfolioId,
    selectPortfolio,
    setActiveTab,
    createPortfolio,
    updatePortfolio,
    deletePortfolio,
    duplicatePortfolio,
    transferOrCopyAsset,
    fiis,
    dividends,
    selectedMonth,
    getFormattedCurrency,
    getFormattedNumber
  } = useApp();

  // Modals state
  const [isCreateOrEditOpen, setIsCreateOrEditOpen] = useState(false);
  const [editingPortfolio, setEditingPortfolio] = useState<Portfolio | null>(null);
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    cor: '#10B981',
    icone: 'wallet',
    objetivoRendaMensal: 0
  });

  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferState, setTransferState] = useState({
    fromPortfolioId: '',
    toPortfolioId: '',
    ticker: '',
    cotas: 1,
    mode: 'move' as 'move' | 'copy'
  });

  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Open creation modal
  const handleOpenCreate = () => {
    setEditingPortfolio(null);
    setFormData({
      nome: '',
      descricao: '',
      cor: COLOR_PRESETS[Math.floor(Math.random() * COLOR_PRESETS.length)].hex,
      icone: 'wallet',
      objetivoRendaMensal: 1000
    });
    setIsCreateOrEditOpen(true);
  };

  // Open edit modal
  const handleOpenEdit = (p: Portfolio) => {
    setEditingPortfolio(p);
    setFormData({
      nome: p.nome,
      descricao: p.descricao || '',
      cor: p.cor || '#10B981',
      icone: p.icone || 'wallet',
      objetivoRendaMensal: p.objetivoRendaMensal || 0
    });
    setIsCreateOrEditOpen(true);
  };

  // Save creation or edit
  const handleSavePortfolio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nome.trim()) return;

    if (editingPortfolio) {
      updatePortfolio(editingPortfolio.id, {
        nome: formData.nome.trim(),
        descricao: formData.descricao.trim(),
        cor: formData.cor,
        icone: formData.icone,
        objetivoRendaMensal: Number(formData.objetivoRendaMensal) || 0
      });
    } else {
      createPortfolio({
        nome: formData.nome.trim(),
        descricao: formData.descricao.trim(),
        cor: formData.cor,
        icone: formData.icone,
        objetivoRendaMensal: Number(formData.objetivoRendaMensal) || 0
      });
    }
    setIsCreateOrEditOpen(false);
  };

  // Open transfer modal
  const handleOpenTransfer = (initialFromId?: string) => {
    const fromId = initialFromId || activePortfolioId || portfolios[0]?.id || '';
    const otherPortfolios = portfolios.filter(p => p.id !== fromId);
    const toId = otherPortfolios[0]?.id || '';
    const fromPort = portfolios.find(p => p.id === fromId);
    const firstTicker = fromPort?.items[0]?.ticker || '';
    const firstCotas = fromPort?.items[0]?.cotas || 1;

    setTransferState({
      fromPortfolioId: fromId,
      toPortfolioId: toId,
      ticker: firstTicker,
      cotas: Math.min(10, firstCotas),
      mode: 'move'
    });
    setIsTransferModalOpen(true);
  };

  const handleExecuteTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferState.fromPortfolioId || !transferState.toPortfolioId || !transferState.ticker) return;

    transferOrCopyAsset(
      transferState.fromPortfolioId,
      transferState.toPortfolioId,
      transferState.ticker,
      Number(transferState.cotas),
      transferState.mode
    );
    setIsTransferModalOpen(false);
  };

  // Portfolio metrics calculation helper
  const getPortfolioMetrics = (p: Portfolio) => {
    const totalInvested = p.items.reduce((acc, it) => acc + it.cotas * it.precoMedio, 0);
    const totalCurrentValue = p.items.reduce((acc, it) => {
      const fii = fiis.find(f => f.ticker === it.ticker);
      return acc + it.cotas * (fii ? fii.precoAtual : it.precoMedio);
    }, 0);

    // Monthly estimated dividends
    const estimatedMonthlyIncome = p.items.reduce((acc, it) => {
      const fii = fiis.find(f => f.ticker === it.ticker);
      const provento = fii?.ultimoProvento || 0;
      return acc + it.cotas * provento;
    }, 0);

    const goalProgress = p.objetivoRendaMensal && p.objetivoRendaMensal > 0
      ? Math.min(100, Math.round((estimatedMonthlyIncome / p.objetivoRendaMensal) * 100))
      : null;

    const yieldPercent = totalInvested > 0 ? ((totalCurrentValue - totalInvested) / totalInvested) * 100 : 0;

    return {
      totalInvested,
      totalCurrentValue,
      estimatedMonthlyIncome,
      goalProgress,
      yieldPercent,
      assetCount: p.items.length
    };
  };

  // Consolidated overall metrics
  const totalPortfoliosCount = portfolios.length;
  const consolidatedMetrics = portfolios.reduce(
    (acc, p) => {
      const m = getPortfolioMetrics(p);
      return {
        totalInvested: acc.totalInvested + m.totalInvested,
        totalCurrentValue: acc.totalCurrentValue + m.totalCurrentValue,
        estimatedMonthlyIncome: acc.estimatedMonthlyIncome + m.estimatedMonthlyIncome,
        totalAssets: acc.totalAssets + m.assetCount
      };
    },
    { totalInvested: 0, totalCurrentValue: 0, estimatedMonthlyIncome: 0, totalAssets: 0 }
  );

  const getIconComponent = (iconId?: string) => {
    const found = ICON_PRESETS.find(i => i.id === iconId);
    return found ? found.Icon : Wallet;
  };

  return (
    <div className="min-h-screen bg-transparent text-slate-100 pb-32 pt-8 px-4 max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-6 h-6 text-emerald-400" />
            <h1 className="text-2xl font-bold tracking-tight text-white">Minhas Carteiras</h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Gerencie múltiplos portfólios e estratégias de FIIs</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-bold text-xs shadow-[0_0_15px_rgba(16,185,129,0.3)] transition"
        >
          <Plus className="w-4 h-4" />
          <span>Nova</span>
        </button>
      </div>

      {/* Global Consolidated Summary Card */}
      <div className="bg-gradient-to-br from-slate-900/90 via-slate-900/80 to-slate-950/90 backdrop-blur-xl rounded-2xl p-4 border border-slate-800 shadow-xl mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-bold tracking-wider uppercase text-slate-300">
              Patrimônio Consolidado Global
            </span>
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
            {totalPortfoliosCount} {totalPortfoliosCount === 1 ? 'carteira' : 'carteiras'}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <p className="text-[10px] uppercase font-semibold text-slate-400">Total Acumulado</p>
            <p className="text-xl font-black text-white mt-0.5">
              {getFormattedCurrency(consolidatedMetrics.totalCurrentValue)}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-slate-400">Renda Mensal Est.</p>
            <p className="text-xl font-black text-emerald-400 mt-0.5">
              {getFormattedCurrency(consolidatedMetrics.estimatedMonthlyIncome)}
            </p>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-xs">
          <button
            onClick={() => {
              setActivePortfolioId('all');
              setActiveTab('carteira');
            }}
            className={`flex items-center gap-1.5 font-bold transition px-2.5 py-1 rounded-lg ${
              activePortfolioId === 'all'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 border border-transparent'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ver Visão Consolidada</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          {portfolios.length > 1 && (
            <button
              onClick={() => handleOpenTransfer()}
              className="flex items-center gap-1 text-slate-400 hover:text-emerald-400 font-medium transition"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Transferir Cotas</span>
            </button>
          )}
        </div>
      </div>

      {/* Portfolio List */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Suas Carteiras</h2>
          <span className="text-[11px] text-slate-400">Toque para definir como ativa</span>
        </div>

        {portfolios.map(portfolio => {
          const metrics = getPortfolioMetrics(portfolio);
          const isActive = activePortfolioId === portfolio.id;
          const Icon = getIconComponent(portfolio.icone);

          return (
            <div
              key={portfolio.id}
              className={`rounded-2xl border transition-all relative overflow-hidden backdrop-blur-md ${
                isActive
                  ? 'bg-slate-900/95 border-emerald-500/60 shadow-[0_4px_25px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/40'
                  : 'bg-slate-900/70 border-slate-800 hover:border-slate-700/80'
              }`}
            >
              {/* Top Accent Color Bar */}
              <div
                className="h-1 w-full"
                style={{ backgroundColor: portfolio.cor || '#10B981' }}
              />

              <div className="p-4">
                {/* Header of the Card */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md flex-shrink-0"
                      style={{
                        backgroundColor: `${portfolio.cor || '#10B981'}20`,
                        color: portfolio.cor || '#10B981',
                        border: `1px solid ${portfolio.cor || '#10B981'}40`
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-white text-base truncate">{portfolio.nome}</h3>
                        {portfolio.isDefault && (
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                            Principal
                          </span>
                        )}
                        {isActive && (
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-blue-500/15 border border-blue-500/30 text-blue-400">
                            Ativa
                          </span>
                        )}
                        {portfolio.settings?.bloqueioSegurancaAtivo && (
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center gap-0.5" title="Carteira protegida por PIN">
                            <Lock className="w-2.5 h-2.5" /> PIN
                          </span>
                        )}
                      </div>
                      {portfolio.descricao && (
                        <p className="text-xs text-slate-400 truncate mt-0.5">{portfolio.descricao}</p>
                      )}
                    </div>
                  </div>

                  {/* Actions Dropdown / Quick Buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenEdit(portfolio);
                      }}
                      title="Editar Carteira"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicatePortfolio(portfolio.id);
                      }}
                      title="Duplicar Carteira"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {portfolios.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingId(portfolio.id);
                        }}
                        title="Excluir Carteira"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="mt-3.5 grid grid-cols-2 gap-2.5 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/60">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">Patrimônio</span>
                    <p className="text-sm font-bold text-white mt-0.5">
                      {getFormattedCurrency(metrics.totalCurrentValue)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">Renda / Mês Est.</span>
                    <p className="text-sm font-bold text-emerald-400 mt-0.5">
                      {getFormattedCurrency(metrics.estimatedMonthlyIncome)}
                    </p>
                  </div>
                </div>

                {/* Monthly Income Goal Bar if configured */}
                {portfolio.objetivoRendaMensal && portfolio.objetivoRendaMensal > 0 && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-400 flex items-center gap-1 font-medium">
                        <Target className="w-3 h-3 text-amber-400" />
                        Meta Mensal: {getFormattedCurrency(portfolio.objetivoRendaMensal)}
                      </span>
                      <span className="font-bold text-amber-300">{metrics.goalProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${metrics.goalProgress}%`,
                          backgroundColor: portfolio.cor || '#10B981'
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Assets preview and Switch Buttons */}
                <div className="mt-3.5 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <span className="font-medium">{metrics.assetCount} {metrics.assetCount === 1 ? 'FII' : 'FIIs'}</span>
                    {metrics.assetCount > 0 && (
                      <span className="text-[10px] text-slate-400 truncate max-w-[150px]">
                        ({portfolio.items.slice(0, 4).map(i => i.ticker).join(', ')}{portfolio.items.length > 4 ? '...' : ''})
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {portfolios.length > 1 && metrics.assetCount > 0 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenTransfer(portfolio.id);
                        }}
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 transition"
                      >
                        <ArrowRightLeft className="w-3 h-3" />
                        <span>Mover</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        selectPortfolio(portfolio.id);
                        setActiveTab('carteira');
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                        isActive
                          ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.25)]'
                          : 'bg-slate-800 hover:bg-slate-700 text-white'
                      }`}
                    >
                      <span>{isActive ? 'Ver Ativos' : 'Tornar Ativa'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 max-w-sm w-full shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Excluir Carteira?</h3>
            <p className="text-xs text-slate-400 mt-1 mb-5">
              Esta ação removerá esta carteira e suas alocações específicas. Os dados não poderão ser recuperados.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeletingId(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  deletePortfolio(deletingId);
                  setDeletingId(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Portfolio Modal */}
      {isCreateOrEditOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 max-w-md w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsCreateOrEditOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${formData.cor}25`, color: formData.cor }}
              >
                {editingPortfolio ? <Edit3 className="w-5 h-5" /> : <FolderPlus className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="font-bold text-white text-lg">
                  {editingPortfolio ? 'Editar Carteira' : 'Criar Nova Carteira'}
                </h3>
                <p className="text-xs text-slate-400">Configure estratégia, meta e identidade visual</p>
              </div>
            </div>

            <form onSubmit={handleSavePortfolio} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Nome da Carteira *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Carteira Renda Mensal, High Yield, Aposentadoria"
                  value={formData.nome}
                  onChange={e => setFormData({ ...formData, nome: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder:text-slate-400 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Descrição / Estratégia (Opcional)</label>
                <input
                  type="text"
                  placeholder="Ex: Foco em galpões logísticos e papel com DY > 11%"
                  value={formData.descricao}
                  onChange={e => setFormData({ ...formData, descricao: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder:text-slate-400 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Meta de Renda Passiva Mensal (R$)</label>
                <input
                  type="number"
                  step="50"
                  min="0"
                  placeholder="Ex: 2500"
                  value={formData.objetivoRendaMensal || ''}
                  onChange={e => setFormData({ ...formData, objetivoRendaMensal: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder:text-slate-400 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Color Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Cor da Carteira</label>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {COLOR_PRESETS.map(preset => (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() => setFormData({ ...formData, cor: preset.hex })}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                        formData.cor === preset.hex ? 'ring-2 ring-white scale-110' : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: preset.hex }}
                    >
                      {formData.cor === preset.hex && <Check className="w-4 h-4 text-white drop-shadow" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Icon Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Ícone Representativo</label>
                <div className="grid grid-cols-4 gap-2">
                  {ICON_PRESETS.map(({ id, label, Icon }) => {
                    const isSelected = formData.icone === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setFormData({ ...formData, icone: id })}
                        className={`flex flex-col items-center justify-center p-2.5 rounded-xl border transition ${
                          isSelected
                            ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-400'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Icon className="w-5 h-5 mb-1" />
                        <span className="text-[10px] font-semibold">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOrEditOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                >
                  {editingPortfolio ? 'Salvar Alterações' : 'Criar Carteira'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transfer / Move Assets Modal */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 max-w-md w-full shadow-2xl relative">
            <button
              onClick={() => setIsTransferModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
                <ArrowRightLeft className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-lg">Mover / Copiar Ativos</h3>
                <p className="text-xs text-slate-400">Transfira cotas entre suas carteiras</p>
              </div>
            </div>

            <form onSubmit={handleExecuteTransfer} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setTransferState({ ...transferState, mode: 'move' })}
                  className={`py-1.5 text-xs font-bold rounded-lg transition ${
                    transferState.mode === 'move'
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Mover (Transfere)
                </button>
                <button
                  type="button"
                  onClick={() => setTransferState({ ...transferState, mode: 'copy' })}
                  className={`py-1.5 text-xs font-bold rounded-lg transition ${
                    transferState.mode === 'copy'
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Copiar (Duplica)
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Carteira de Origem</label>
                <select
                  value={transferState.fromPortfolioId}
                  onChange={e => {
                    const newFrom = e.target.value;
                    const fromPort = portfolios.find(p => p.id === newFrom);
                    const firstTicker = fromPort?.items[0]?.ticker || '';
                    const firstCotas = fromPort?.items[0]?.cotas || 1;
                    const remaining = portfolios.filter(p => p.id !== newFrom);
                    setTransferState({
                      ...transferState,
                      fromPortfolioId: newFrom,
                      toPortfolioId: remaining[0]?.id || '',
                      ticker: firstTicker,
                      cotas: Math.min(10, firstCotas)
                    });
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500"
                >
                  {portfolios.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.nome} ({p.items.length} FIIs)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Carteira de Destino</label>
                <select
                  value={transferState.toPortfolioId}
                  onChange={e => setTransferState({ ...transferState, toPortfolioId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500"
                >
                  {portfolios
                    .filter(p => p.id !== transferState.fromPortfolioId)
                    .map(p => (
                      <option key={p.id} value={p.id}>
                        {p.nome}
                      </option>
                    ))}
                </select>
              </div>

              {/* Asset to transfer */}
              {(() => {
                const currentFromPort = portfolios.find(p => p.id === transferState.fromPortfolioId);
                const items = currentFromPort?.items || [];
                const currentItem = items.find(i => i.ticker === transferState.ticker);
                const maxCotas = currentItem ? currentItem.cotas : 0;

                if (items.length === 0) {
                  return (
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-center text-xs text-amber-300">
                      A carteira de origem não possui ativos cadastrados.
                    </div>
                  );
                }

                return (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Selecione o FII</label>
                      <select
                        value={transferState.ticker}
                        onChange={e => {
                          const newTicker = e.target.value;
                          const it = items.find(i => i.ticker === newTicker);
                          setTransferState({
                            ...transferState,
                            ticker: newTicker,
                            cotas: Math.min(10, it?.cotas || 1)
                          });
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500 font-bold"
                      >
                        {items.map(it => (
                          <option key={it.ticker} value={it.ticker}>
                            {it.ticker} — {it.cotas} cotas (PM {getFormattedCurrency(it.precoMedio)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-300">Quantidade de Cotas</label>
                        <span className="text-[11px] text-slate-400">Máximo: {maxCotas} cotas</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          max={maxCotas}
                          value={transferState.cotas}
                          onChange={e => setTransferState({ ...transferState, cotas: Number(e.target.value) })}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500 font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => setTransferState({ ...transferState, cotas: maxCotas })}
                          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition"
                        >
                          Tudo
                        </button>
                      </div>
                    </div>
                  </>
                );
              })()}

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!transferState.ticker || transferState.cotas <= 0}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition disabled:opacity-50 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                >
                  Confirmar Transferência
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
