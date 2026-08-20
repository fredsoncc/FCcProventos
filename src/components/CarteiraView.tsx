import React, { useState } from 'react';
import { Pencil, Plus, Trash2, RefreshCw, Globe, Sparkles, WifiOff, Layers, ChevronDown, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EditFiiModal } from './EditFiiModal';

export const CarteiraView: React.FC = () => {
  const {
    portfolio,
    portfolios,
    activePortfolioId,
    setActivePortfolioId,
    selectPortfolio,
    activePortfolio,
    isConsolidatedView,
    setActiveTab,
    fiis,
    getFormattedNumber,
    getFormattedCurrency,
    settings,
    isSyncingNet,
    isOnline,
    lastSyncTime,
    syncStatusMessage,
    syncProventosFromNet,
    removeFiiFromPortfolio
  } = useApp();

  const [editingTicker, setEditingTicker] = useState<string | undefined>(undefined);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [deletingTicker, setDeletingTicker] = useState<string | null>(null);
  const [isSwitcherOpen, setIsSwitcherOpen] = useState<boolean>(false);

  const handleEditClick = (ticker: string) => {
    setEditingTicker(ticker);
    setIsEditModalOpen(true);
  };

  const handleConfirmCardDelete = () => {
    if (deletingTicker) {
      removeFiiFromPortfolio(deletingTicker);
      setDeletingTicker(null);
    }
  };

  const handleAddClick = () => {
    setEditingTicker(undefined);
    setIsEditModalOpen(true);
  };

  // Calculate totals
  const totalInvested = portfolio.reduce((acc, item) => acc + item.cotas * item.precoMedio, 0);
  const totalCurrentValue = portfolio.reduce((acc, item) => {
    const fii = fiis.find(f => f.ticker === item.ticker);
    const price = fii ? fii.precoAtual : item.precoMedio;
    return acc + item.cotas * price;
  }, 0);

  return (
    <div className="min-h-screen bg-transparent text-slate-100 pb-28 pt-6 px-4 max-w-md mx-auto">
      {/* Portfolio Selector Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between gap-2 bg-slate-900/90 border border-slate-800/90 rounded-2xl p-2.5 shadow-md">
          <div className="relative flex-1">
            <button
              onClick={() => setIsSwitcherOpen(!isSwitcherOpen)}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 text-left transition"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor: isConsolidatedView ? '#10B981' : (activePortfolio?.cor || '#10B981')
                  }}
                />
                <span className="font-bold text-xs text-white truncate">
                  {isConsolidatedView ? 'Visão Consolidada (Todas)' : (activePortfolio?.nome || 'Carteira Principal')}
                </span>
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isSwitcherOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isSwitcherOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 z-30 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-1.5 space-y-1">
                <button
                  onClick={() => {
                    setActivePortfolioId('all');
                    setIsSwitcherOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-left transition ${
                    isConsolidatedView
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Visão Consolidada (Todas)</span>
                  </div>
                  <span className="text-[10px] text-slate-400">{portfolios.length} cart.</span>
                </button>

                <div className="h-px bg-slate-800 my-1" />

                {portfolios.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      selectPortfolio(p.id);
                      setIsSwitcherOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-left transition ${
                      activePortfolioId === p.id
                        ? 'bg-slate-800 text-white border border-slate-700'
                        : 'text-slate-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: p.cor || '#10B981' }}
                      />
                      <span className="truncate">{p.nome}</span>
                      {p.settings?.bloqueioSegurancaAtivo && (
                        <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-normal">{p.items.length} FIIs</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveTab('carteiras')}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-slate-300 hover:text-white transition flex items-center gap-1.5 text-xs font-bold"
            title="Gerenciar Carteiras"
          >
            <Layers className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Gerenciar</span>
          </button>
        </div>
      </div>

      {/* Page Title */}
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {isConsolidatedView ? 'Patrimônio Consolidado' : (activePortfolio?.nome || 'Minha Carteira')}
          </h1>
          <button
            onClick={() => syncProventosFromNet()}
            disabled={isSyncingNet || !isOnline}
            title={
              !isOnline
                ? 'Modo Offline: Cache Local Ativo'
                : isSyncingNet
                ? 'Sincronizando com Fundos.NET...'
                : 'Sincronizar com Fundos.NET'
            }
            aria-label="Sincronizar com Fundos.NET"
            className="w-8 h-8 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-emerald-400 flex items-center justify-center transition active:scale-90 disabled:opacity-50 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncingNet ? 'animate-spin text-emerald-400' : 'text-emerald-400'}`} />
          </button>
        </div>
        
        {/* Total Summary Header */}
        <div className="mt-4 bg-slate-900/80 backdrop-blur-md rounded-2xl p-5 text-center border border-slate-800/90 shadow-lg">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Patrimônio em FIIs</p>
          <p className="text-3xl font-extrabold text-white mt-1">
            {getFormattedCurrency(totalCurrentValue)}
          </p>
          {settings.usarPrecoMedio && (
            <p className="text-xs text-slate-400 mt-1">
              Custo Total: <span className="text-slate-200 font-medium">{getFormattedCurrency(totalInvested)}</span>
            </p>
          )}

          {(lastSyncTime || !isOnline || syncStatusMessage) && (
            <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-col items-center gap-1">
              {!isOnline && (
                <div className="bg-amber-500/15 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1.5">
                  <WifiOff className="w-3 h-3 text-amber-400" />
                  <span>Modo Offline: Cache Local Ativo</span>
                </div>
              )}

              {lastSyncTime && (
                <span className="text-[10px] text-slate-400 flex items-center gap-1.5 font-medium">
                  <Globe className="w-3 h-3 text-emerald-400" />
                  Dados salvos em cache ({lastSyncTime})
                </span>
              )}

              {syncStatusMessage && (
                <div className="bg-emerald-500 text-slate-950 font-black text-[11px] px-3 py-1 rounded-lg shadow-md animate-bounce mt-1">
                  {syncStatusMessage}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Portfolio Items List */}
      <div className="space-y-3">
        {portfolio.length === 0 ? (
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 shadow-sm">
            <p className="text-sm">Sua carteira está vazia.</p>
            <button
              onClick={handleAddClick}
              className="mt-4 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition"
            >
              Adicionar Primeiro FII
            </button>
          </div>
        ) : (
          portfolio.map(item => {
            const fii = fiis.find(f => f.ticker === item.ticker);
            return (
              <div
                key={item.ticker}
                className="bg-slate-900/90 text-slate-100 border border-slate-800/90 rounded-2xl px-5 py-4 flex justify-between items-center shadow-md transition hover:border-slate-700/80"
              >
                <div>
                  <h2 className="text-lg font-black text-slate-100 tracking-wider">
                    {item.ticker}
                  </h2>
                  {fii && (
                    <p className="text-[11px] font-medium text-slate-400 truncate max-w-[150px]">
                      {fii.segmento}
                    </p>
                  )}
                </div>

                <div className="text-center">
                  <span className="text-sm font-bold text-slate-200">
                    {getFormattedNumber(item.cotas, true)}
                  </span>
                  {settings.usarPrecoMedio && item.precoMedio > 0 && (
                    <p className="text-[11px] text-slate-400 font-medium">
                      PM: R$ {item.precoMedio.toFixed(2).replace('.', ',')}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleEditClick(item.ticker)}
                    className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-slate-800/80 rounded-full transition"
                    title="Editar cota"
                  >
                    <Pencil className="w-4.5 h-4.5 stroke-[2.2]" />
                  </button>
                  <button
                    onClick={() => setDeletingTicker(item.ticker)}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/15 rounded-full transition"
                    title="Remover FII da carteira"
                  >
                    <Trash2 className="w-4.5 h-4.5 stroke-[2.2]" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deletingTicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-6 text-center animate-in fade-in zoom-in duration-150 text-slate-100">
            <div className="w-12 h-12 bg-red-500/15 border border-red-500/30 text-red-400 rounded-full flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">Remover FII da Carteira?</h3>
            <p className="text-sm text-slate-400 mt-1">
              Deseja realmente remover o ativo <strong className="text-slate-200">{deletingTicker}</strong> da sua carteira?
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setDeletingTicker(null)}
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition text-sm"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmCardDelete}
                className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold transition text-sm shadow-md shadow-red-600/30"
              >
                Sim, Remover
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Floating Green Button */}
      <div className="mt-8 flex justify-center">
        <button
          onClick={handleAddClick}
          className="w-full bg-emerald-500 hover:bg-emerald-400 active:scale-98 text-slate-950 font-extrabold text-base py-3.5 px-6 rounded-2xl shadow-xl shadow-emerald-500/20 transition-all duration-150 flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
          <span>Adicione FIIs</span>
        </button>
      </div>

      {/* Edit Modal */}
      <EditFiiModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialTicker={editingTicker}
      />
    </div>
  );
};
