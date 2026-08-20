import React, { useState, useEffect, useRef } from 'react';
import { X, Check, Trash2, Search, Plus, Sparkles, Building2, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getOfficialFiiMetadata } from '../utils/fiiDatabase';

interface EditFiiModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTicker?: string;
}

export const EditFiiModal: React.FC<EditFiiModalProps> = ({ isOpen, onClose, initialTicker }) => {
  const {
    fiis,
    portfolio,
    portfolios,
    activePortfolioId,
    removeFiiFromPortfolio,
    addFiiToPortfolio,
    syncProventosFromNet,
    settings
  } = useApp();

  const [tickerInput, setTickerInput] = useState<string>('APTO11');
  const [selectedTicker, setSelectedTicker] = useState<string>('APTO11');
  const [targetPortfolioId, setTargetPortfolioId] = useState<string>(() => {
    return activePortfolioId !== 'all' ? activePortfolioId : (portfolios[0]?.id || 'carteira-principal');
  });
  const [cotas, setCotas] = useState<number>(100);
  const [precoMedio, setPrecoMedio] = useState<number>(10.0);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [showConfirmDelete, setShowConfirmDelete] = useState<boolean>(false);

  useEffect(() => {
    setShowConfirmDelete(false);
    if (activePortfolioId !== 'all') {
      setTargetPortfolioId(activePortfolioId);
    } else if (portfolios.length > 0) {
      setTargetPortfolioId(portfolios[0].id);
    }
  }, [activePortfolioId, portfolios, isOpen]);

  useEffect(() => {
    setShowConfirmDelete(false);
    if (initialTicker) {
      const formatted = initialTicker.toUpperCase();
      setSelectedTicker(formatted);
      setTickerInput(formatted);
      const item = portfolio.find(p => p.ticker === formatted);
      if (item) {
        setCotas(item.cotas);
        setPrecoMedio(item.precoMedio || 0);
      } else {
        const fii = fiis.find(f => f.ticker === formatted);
        setCotas(100);
        setPrecoMedio(fii ? fii.precoAtual : 10.0);
      }
    } else {
      setSelectedTicker('MXRF11');
      setTickerInput('MXRF11');
      const item = portfolio.find(p => p.ticker === 'MXRF11');
      if (item) {
        setCotas(item.cotas);
        setPrecoMedio(item.precoMedio);
      } else {
        const fii = fiis.find(f => f.ticker === 'MXRF11');
        setCotas(100);
        setPrecoMedio(fii ? fii.precoAtual : 10.0);
      }
    }
  }, [initialTicker, isOpen, portfolio, fiis]);

  // Close suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (val: string) => {
    setTickerInput(val);
    setShowSuggestions(true);

    const formatted = val.trim().toUpperCase();
    setSelectedTicker(formatted);

    // Auto fill details if matched in existing list or portfolio
    const item = portfolio.find(p => p.ticker === formatted);
    if (item) {
      setCotas(item.cotas);
      setPrecoMedio(item.precoMedio);
    } else {
      const fii = fiis.find(f => f.ticker === formatted);
      if (fii) {
        setPrecoMedio(fii.precoAtual);
      }
    }
  };

  const handleSelectTicker = (ticker: string) => {
    const formatted = ticker.toUpperCase();
    setSelectedTicker(formatted);
    setTickerInput(formatted);
    setShowSuggestions(false);

    const item = portfolio.find(p => p.ticker === formatted);
    if (item) {
      setCotas(item.cotas);
      setPrecoMedio(item.precoMedio);
    } else {
      const fii = fiis.find(f => f.ticker === formatted);
      setCotas(100);
      setPrecoMedio(fii ? fii.precoAtual : 10.0);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTicker = (selectedTicker || tickerInput).trim().toUpperCase();
    if (!finalTicker) return;

    addFiiToPortfolio(finalTicker, Number(cotas), Number(precoMedio), targetPortfolioId);
    syncProventosFromNet([finalTicker]);
    onClose();
  };

  const handleConfirmDelete = () => {
    removeFiiFromPortfolio(selectedTicker, targetPortfolioId);
    setShowConfirmDelete(false);
    onClose();
  };

  if (!isOpen) return null;

  const currentItem = portfolio.find(p => p.ticker === selectedTicker);

  if (showConfirmDelete) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-6 text-center animate-in fade-in zoom-in duration-150 text-slate-100">
          <div className="w-12 h-12 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-full flex items-center justify-center mx-auto mb-3">
            <Trash2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Remover FII da Carteira?</h3>
          <p className="text-sm text-slate-400 mt-1">
            Deseja realmente remover o ativo <strong className="text-white">{selectedTicker}</strong> da sua carteira?
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => setShowConfirmDelete(false)}
              className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition text-sm"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="flex-1 py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-black transition text-sm shadow-md shadow-rose-600/20 active:scale-98"
            >
              Sim, Remover
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Filter suggestions
  const cleanSearch = tickerInput.trim().toLowerCase();
  const matchingFiis = fiis.filter(
    f => f.ticker.toLowerCase().includes(cleanSearch) || f.nome.toLowerCase().includes(cleanSearch)
  );

  const exactMatchExists = fiis.some(f => f.ticker.toLowerCase() === cleanSearch);
  const showCreateOption = cleanSearch.length >= 2 && !exactMatchExists;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
      <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-150">
        <div className="bg-slate-950/80 border-b border-slate-800 text-white p-4 flex justify-between items-center">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-400" />
            <span>{currentItem ? `Editar ${selectedTicker}` : 'Adicionar FII à Carteira'}</span>
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div className="relative" ref={dropdownRef}>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              CÓDIGO DO FII (AUTO-COMPLETAR E BUSCA)
            </label>
            <div className="relative">
              <input
                type="text"
                value={tickerInput}
                onChange={e => handleInputChange(e.target.value)}
                onFocus={() => setShowSuggestions(true)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 pr-9 font-black text-slate-100 uppercase focus:outline-none focus:border-emerald-500/50 text-base tracking-wider"
                placeholder="Ex: MXRF11, HGLG11, TGAR11..."
              />
              <Search className="w-5 h-5 text-slate-500 absolute right-3 top-3.5 pointer-events-none" />
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-slate-900 rounded-xl shadow-2xl border border-slate-800 z-50 max-h-56 overflow-y-auto divide-y divide-slate-800">
                {/* Create New Asset Option */}
                {showCreateOption && (
                  <button
                    type="button"
                    onClick={() => handleSelectTicker(tickerInput.trim().toUpperCase())}
                    className="w-full text-left p-3 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-200 flex items-center gap-2.5 transition group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center font-black shrink-0">
                      <Plus className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-emerald-300">
                        Cadastrar novo ativo: <span className="underline">{tickerInput.trim().toUpperCase()}</span>
                      </p>
                      <p className="text-[10px] text-emerald-400/80 font-medium flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Buscará cotação e proventos na Web automaticamente
                      </p>
                    </div>
                  </button>
                )}

                {/* List Matched Existing FIIs */}
                {matchingFiis.map(fii => (
                  <button
                    key={fii.ticker}
                    type="button"
                    onClick={() => handleSelectTicker(fii.ticker)}
                    className="w-full text-left p-3 hover:bg-slate-800/70 flex justify-between items-center transition"
                  >
                    <div>
                      <span className="font-extrabold text-sm text-slate-100 tracking-wider">
                        {fii.ticker}
                      </span>
                      <p className="text-[10px] text-slate-400 font-medium truncate max-w-[180px]">
                        {fii.nome}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-400 block">
                        R$ {fii.precoAtual.toFixed(2)}
                      </span>
                      <span className="text-[9px] text-slate-400 font-semibold">
                        DY {fii.dy12m}%
                      </span>
                    </div>
                  </button>
                ))}

                {matchingFiis.length === 0 && !showCreateOption && (
                  <div className="p-3 text-center text-xs text-slate-500 font-medium">
                    Digite ao menos 2 letras do código do FII...
                  </div>
                )}
              </div>
            )}

            {/* Active Ticker Info & CNPJ Preview */}
            {selectedTicker && (
              <div className="mt-2 p-2.5 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div className="truncate">
                    <span className="font-semibold text-slate-200 block truncate text-[11px]">
                      {getOfficialFiiMetadata(selectedTicker).nome}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      CNPJ: {getOfficialFiiMetadata(selectedTicker).cnpj}
                    </span>
                  </div>
                </div>
                <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold px-2 py-0.5 rounded shrink-0">
                  Auto I.R.
                </span>
              </div>
            )}
          </div>

          {portfolios.length > 1 && (
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                CARTEIRA DE DESTINO
              </label>
              <select
                value={targetPortfolioId}
                onChange={e => setTargetPortfolioId(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 font-bold text-slate-100 focus:outline-none focus:border-emerald-500/50 text-sm"
              >
                {portfolios.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.nome} {p.isDefault ? '(Principal)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              QUANTIDADE DE COTAS
            </label>
            <input
              type="number"
              min="0"
              step="1"
              required
              value={cotas}
              onChange={e => setCotas(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 font-extrabold text-slate-100 focus:outline-none focus:border-emerald-500/50 text-lg"
              placeholder="Ex: 100"
            />
          </div>

          {settings.usarPrecoMedio && (
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                PREÇO MÉDIO DE COMPRA (R$)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={precoMedio}
                onChange={e => setPrecoMedio(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 font-extrabold text-slate-100 focus:outline-none focus:border-emerald-500/50 text-lg"
                placeholder="Ex: 9.85"
              />
            </div>
          )}

          <div className="pt-2 flex gap-2">
            {currentItem && (
              <button
                type="button"
                onClick={() => setShowConfirmDelete(true)}
                className="px-3.5 py-3 bg-rose-500/20 border border-rose-500/30 text-rose-400 hover:bg-rose-500/30 rounded-xl font-bold transition flex items-center justify-center"
                title="Remover FII"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
            <button
              type="submit"
              className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3.5 px-4 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              Salvar na Carteira
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

