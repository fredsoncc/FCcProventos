import React, { useState, useEffect } from 'react';
import { X, TrendingUp, DollarSign, Calendar, Percent, ArrowUpRight, ArrowDownRight, Layers, BarChart2, ShieldAlert, Sparkles, CheckCircle2, ChevronRight, Globe, RefreshCw, Radio, Search, FileCheck2 } from 'lucide-react';
import { FIIAsset, PortfolioItem, DividendPayment } from '../types';
import { getAsset12MonthAnalysis, Asset12mAnalysis } from '../utils/dividendHistory';

interface AssetProventosDetailModalProps {
  ticker: string;
  selectedMonth: string;
  fii?: FIIAsset;
  portfolioItem?: PortfolioItem;
  allDividends: DividendPayment[];
  getFormattedCurrency: (val: number) => string;
  getFormattedNumber: (val: number) => string;
  onClose: () => void;
}

export const AssetProventosDetailModal: React.FC<AssetProventosDetailModalProps> = ({
  ticker,
  selectedMonth,
  fii,
  portfolioItem,
  allDividends,
  getFormattedCurrency,
  getFormattedNumber,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'resumo' | 'historico' | 'radar'>('resumo');
  const [hoveredMonthIndex, setHoveredMonthIndex] = useState<number | null>(null);

  // Live CVM & Alpha Vantage Scanner state
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const handleLiveScan = async () => {
    setIsScanning(true);
    setScanError(null);
    try {
      const res = await fetch(`/api/fii/live-scan/${ticker}`);
      if (!res.ok) throw new Error('Falha ao consultar servidor');
      const data = await res.json();
      if (data.success) {
        setScanResult(data);
      } else {
        throw new Error(data.error || 'Erro desconhecido');
      }
    } catch (err: any) {
      setScanError(err.message || 'Erro ao conectar aos servidores de dados B3 / CVM');
    } finally {
      setIsScanning(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'radar' && !scanResult && !isScanning) {
      handleLiveScan();
    }
  }, [activeTab]);

  const analysis: Asset12mAnalysis = getAsset12MonthAnalysis(
    ticker,
    selectedMonth,
    fii,
    portfolioItem,
    allDividends
  );

  // Maximum value for bar heights scaling
  const maxProvento = Math.max(...analysis.history.map(h => h.proventoPorCota), 0.1);

  return (
    <div
      id={`modal-asset-detail-${ticker}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl text-slate-100 flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 pb-4 border-b border-slate-800/80 flex items-start justify-between sticky top-0 bg-slate-900/95 backdrop-blur z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-white tracking-wide">{analysis.ticker}</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {analysis.segmento}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium mt-0.5 line-clamp-1">{analysis.nome}</p>
          </div>

          <button
            id={`btn-close-modal-${ticker}`}
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="px-5 pt-3 flex gap-1.5">
          <button
            id="tab-resumo-pm-dy"
            onClick={() => setActiveTab('resumo')}
            className={`flex-1 py-2 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1 ${
              activeTab === 'resumo'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>PM & DY</span>
          </button>
          <button
            id="tab-historico-12m"
            onClick={() => setActiveTab('historico')}
            className={`flex-1 py-2 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1 ${
              activeTab === 'historico'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Histórico 12M</span>
          </button>
          <button
            id="tab-radar-cvm"
            onClick={() => setActiveTab('radar')}
            className={`flex-1 py-2 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1 ${
              activeTab === 'radar'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Radar CVM / B3</span>
          </button>
        </div>

        {/* Body content */}
        <div className="p-5 space-y-4">
          {activeTab === 'resumo' ? (
            <>
              {/* Preço Atual vs Preço Médio Card */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                    Cotação & Preço Médio (PM)
                  </span>
                  <span className="text-xs font-bold text-slate-300">
                    {getFormattedNumber(analysis.cotas)} {analysis.cotas === 1 ? 'cota' : 'cotas'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  {/* Preço Atual */}
                  <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3">
                    <span className="text-[10.5px] text-slate-400 font-medium block">Preço Atual (Mercado)</span>
                    <span className="text-base font-extrabold text-white mt-0.5 block">
                      {getFormattedCurrency(analysis.precoAtual)}
                    </span>
                    <span className="text-[10px] text-slate-500 mt-1 block">
                      Total: {getFormattedCurrency(analysis.valorTotalAtual)}
                    </span>
                  </div>

                  {/* Preço Médio */}
                  <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3">
                    <span className="text-[10.5px] text-slate-400 font-medium block">Preço Médio (PM)</span>
                    {analysis.precoMedio !== null ? (
                      <>
                        <span className="text-base font-extrabold text-emerald-400 mt-0.5 block">
                          {getFormattedCurrency(analysis.precoMedio)}
                        </span>
                        <div className="flex items-center gap-1 mt-1">
                          {analysis.lucroPrejuizoPercent !== null && (
                            <span className={`text-[10px] font-bold flex items-center ${
                              analysis.lucroPrejuizoPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}>
                              {analysis.lucroPrejuizoPercent >= 0 ? (
                                <ArrowUpRight className="w-3 h-3" />
                              ) : (
                                <ArrowDownRight className="w-3 h-3" />
                              )}
                              {Math.abs(analysis.lucroPrejuizoPercent).toFixed(1)}%
                            </span>
                          )}
                          <span className="text-[9.5px] text-slate-500">vs PM</span>
                        </div>
                      </>
                    ) : (
                      <div className="mt-1">
                        <span className="text-xs font-semibold text-slate-500 block">Não informado</span>
                        <span className="text-[9.5px] text-slate-600 block mt-0.5">Cadastre na Carteira</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* DY Comparativo Card */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Percent className="w-3.5 h-3.5 text-emerald-400" />
                    Comparativo de Dividend Yield (12M)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  {/* DY Preço Atual (Mercado) */}
                  <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3">
                    <span className="text-[10.5px] text-slate-400 font-medium block">DY no Preço Atual</span>
                    <span className="text-lg font-black text-slate-100 mt-0.5 block">
                      {analysis.dyPrecoAtual.toFixed(2).replace('.', ',')}% <span className="text-xs font-normal text-slate-400">a.a.</span>
                    </span>
                    <span className="text-[9.5px] text-slate-500 mt-1 block">Rendimento a mercado</span>
                  </div>

                  {/* DY no Preço Médio (Yield on Cost) */}
                  <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3 relative overflow-hidden">
                    <span className="text-[10.5px] text-slate-400 font-medium block">DY no Preço Médio (YoC)</span>
                    {analysis.dyPrecoMedio !== null ? (
                      <>
                        <span className={`text-lg font-black mt-0.5 block ${
                          analysis.isYieldOnCostSuperior ? 'text-emerald-400' : 'text-slate-100'
                        }`}>
                          {analysis.dyPrecoMedio.toFixed(2).replace('.', ',')}% <span className="text-xs font-normal text-slate-400">a.a.</span>
                        </span>
                        <span className="text-[9.5px] text-slate-400 mt-1 block">Retorno real sobre o custo</span>
                      </>
                    ) : (
                      <div className="mt-1">
                        <span className="text-xs font-semibold text-slate-500 block">Sem PM cadastrado</span>
                        <span className="text-[9.5px] text-slate-600 block mt-0.5">Calcula com Preço Médio</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Comparative Banner */}
                {analysis.dyDiff !== null && (
                  <div className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                    analysis.isYieldOnCostSuperior
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : Math.abs(analysis.dyDiff) < 0.05
                      ? 'bg-slate-800/60 border-slate-700 text-slate-300'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  }`}>
                    {analysis.isYieldOnCostSuperior ? (
                      <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <TrendingUp className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-bold block">
                        {analysis.isYieldOnCostSuperior
                          ? `Yield on Cost +${analysis.dyDiff.toFixed(2).replace('.', ',')}% acima do mercado`
                          : Math.abs(analysis.dyDiff) < 0.05
                          ? 'Yield on Cost equivalente ao mercado'
                          : `Yield on Cost ${analysis.dyDiff.toFixed(2).replace('.', ',')}% vs mercado`}
                      </span>
                      <span className="text-[11px] text-slate-400 mt-0.5 block leading-relaxed">
                        {analysis.isYieldOnCostSuperior
                          ? 'Como você comprou a um preço médio mais baixo que a cotação atual, sua taxa real de retorno em proventos é superior.'
                          : 'Seu custo de aquisição reflete o retorno correspondente aos proventos dos últimos 12 meses.'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* 12m Totals Summary Card */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Total pago em 12 meses:</span>
                  <span className="font-bold text-slate-100">
                    R$ {analysis.totalProventos12mPorCota.toFixed(2).replace('.', ',')} / cota
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Média mensal por cota:</span>
                  <span className="font-bold text-slate-100">
                    R$ {analysis.mediaMensalPorCota.toFixed(2).replace('.', ',')} / cota
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs pt-1.5 border-t border-slate-800/80">
                  <span className="text-slate-400">Total gerado para sua carteira (12m):</span>
                  <span className="font-black text-emerald-400">
                    {getFormattedCurrency(analysis.totalProventos12mCarteira)}
                  </span>
                </div>
              </div>
            </>
          ) : activeTab === 'historico' ? (
            /* Histórico dos 12 meses */
            <>
              {/* Mini Interactive Bar Chart */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <BarChart2 className="w-3.5 h-3.5 text-emerald-400" />
                    Proventos Mês a Mês (Últimos 12M)
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold">
                    Média: R$ {analysis.mediaMensalPorCota.toFixed(2).replace('.', ',')}
                  </span>
                </div>

                {/* Bars Container */}
                <div className="pt-2 pb-1">
                  <div className="h-28 flex items-end justify-between gap-1 px-1">
                    {analysis.history.map((h, idx) => {
                      const heightPercent = maxProvento > 0 ? (h.proventoPorCota / maxProvento) * 100 : 20;
                      const isHovered = hoveredMonthIndex === idx;

                      return (
                        <div
                          key={h.monthYear}
                          className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative"
                          onMouseEnter={() => setHoveredMonthIndex(idx)}
                          onMouseLeave={() => setHoveredMonthIndex(null)}
                          onClick={() => setHoveredMonthIndex(idx === hoveredMonthIndex ? null : idx)}
                        >
                          {/* Tooltip on hover */}
                          {isHovered && (
                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded-md border border-slate-700 shadow-xl whitespace-nowrap z-20 pointer-events-none">
                              R$ {h.proventoPorCota.toFixed(2).replace('.', ',')}
                            </div>
                          )}

                          {/* Bar */}
                          <div
                            style={{ height: `${Math.max(heightPercent, 12)}%` }}
                            className={`w-full max-w-[18px] rounded-t-md transition-all duration-200 ${
                              h.isCurrent
                                ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-sm shadow-emerald-500/30'
                                : isHovered
                                ? 'bg-emerald-400/90'
                                : 'bg-slate-700/80 hover:bg-slate-600'
                            }`}
                          />

                          {/* Month Label */}
                          <span className={`text-[8.5px] mt-1.5 font-medium tracking-tighter truncate ${
                            h.isCurrent ? 'text-emerald-400 font-bold' : 'text-slate-400'
                          }`}>
                            {h.shortLabel.split('/')[0]}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Month by month list */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3 space-y-1.5 max-h-56 overflow-y-auto">
                <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 block">
                  Extrato Mensal dos Últimos 12 Meses
                </span>

                {analysis.history.slice().reverse().map((h) => (
                  <div
                    key={h.monthYear}
                    className={`flex items-center justify-between px-2.5 py-2 rounded-xl text-xs transition ${
                      h.isCurrent
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-200'
                        : 'hover:bg-slate-900/80 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span className="font-semibold">{h.fullLabel}</span>
                      {h.isCurrent && (
                        <span className="text-[9px] font-bold uppercase bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded">
                          Mês Atual
                        </span>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="font-bold text-white block">
                        R$ {h.proventoPorCota.toFixed(2).replace('.', ',')}
                      </span>
                      {analysis.cotas > 0 && (
                        <span className="text-[10px] text-slate-400 block">
                          Total: {getFormattedCurrency(h.totalForCotas)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            /* Radar CVM & Alpha Vantage */
            <div className="space-y-3.5">
              {/* Card de Auditoria Oficial CVM */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                    Auditoria Fundos.NET / CVM
                  </span>
                  <button
                    onClick={handleLiveScan}
                    disabled={isScanning}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition disabled:opacity-50 flex items-center gap-1 text-[10px] font-bold"
                  >
                    <RefreshCw className={`w-3 h-3 ${isScanning ? 'animate-spin text-emerald-400' : ''}`} />
                    <span>{isScanning ? 'Consultando...' : 'Reescanear'}</span>
                  </button>
                </div>

                {isScanning ? (
                  <div className="py-6 flex flex-col items-center justify-center gap-2 text-center">
                    <RefreshCw className="w-6 h-6 text-emerald-400 animate-spin" />
                    <span className="text-xs text-slate-300 font-semibold">Consultando comunicados CVM & Alpha Vantage...</span>
                    <span className="text-[10px] text-slate-500">Buscando avisos aos cotistas no Fundos.NET</span>
                  </div>
                ) : scanError ? (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-300">
                    <span className="font-bold block">Falha temporária de conexão</span>
                    <span className="text-[11px] text-slate-400 mt-0.5 block">{scanError}</span>
                  </div>
                ) : scanResult ? (
                  <div className="space-y-2.5">
                    <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-emerald-400 uppercase font-bold block">Status do Protocolo</span>
                        <span className="text-xs font-black text-white flex items-center gap-1 mt-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          {scanResult.proventoAtual?.fonte === 'FUNDOS_NET' ? 'Oficial Fundos.NET / CVM' : 'Previsão Estatutária B3'}
                        </span>
                      </div>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-mono font-bold">
                        Auditado
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Provento por cota</span>
                        <span className="text-sm font-extrabold text-white mt-0.5 block">
                          R$ {scanResult.proventoAtual?.proventoPorCota?.toFixed(4)?.replace('.', ',') || '0,00'}
                        </span>
                      </div>
                      <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Data de Pagamento</span>
                        <span className="text-sm font-extrabold text-white mt-0.5 block">
                          {scanResult.proventoAtual?.dataPagamento || 'A definir'}
                        </span>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-400 bg-slate-900/50 p-2 rounded-xl border border-slate-800/80 space-y-1">
                      <div className="flex justify-between">
                        <span>Data-Com oficial:</span>
                        <span className="font-semibold text-slate-200">{scanResult.proventoAtual?.dataBase || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Comunicado:</span>
                        <span className="font-medium text-slate-300 truncate max-w-[200px]">{scanResult.proventoAtual?.comunicadoOficial || 'Aviso de Rendimentos'}</span>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Card Alpha Vantage Live B3 Quote */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-sky-400" />
                    Cotação Alpha Vantage B3 ({ticker}.SA)
                  </span>
                  <span className="text-[9px] font-mono bg-sky-500/20 text-sky-300 px-1.5 py-0.2 rounded font-bold">
                    API Ativa
                  </span>
                </div>

                {scanResult?.alphaVantageQuote ? (
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Preço de Mercado</span>
                      <span className="text-sm font-extrabold text-white mt-0.5 block">
                        R$ {scanResult.alphaVantageQuote.price?.toFixed(2)?.replace('.', ',')}
                      </span>
                    </div>
                    <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Variação B3</span>
                      <span className={`text-sm font-extrabold mt-0.5 block ${
                        (scanResult.alphaVantageQuote.change || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {scanResult.alphaVantageQuote.changePercent}
                      </span>
                    </div>
                    {scanResult.alphaVantageQuote.volume && (
                      <div className="col-span-2 bg-slate-900/50 p-2 rounded-xl border border-slate-800/80 text-[11px] flex justify-between text-slate-400">
                        <span>Volume Negociado no Dia:</span>
                        <span className="font-semibold text-slate-200">
                          {getFormattedNumber(scanResult.alphaVantageQuote.volume)} cotas
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 text-xs text-slate-400 flex items-center gap-2">
                    <Radio className="w-4 h-4 text-sky-400 flex-shrink-0 animate-pulse" />
                    <span>Conexão configurada para monitorar a cotação e volume da B3 em tempo real.</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 pt-2 border-t border-slate-800/80 bg-slate-900 text-center">
          <button
            id={`btn-close-modal-bottom-${ticker}`}
            onClick={onClose}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition active:scale-98"
          >
            Fechar Informações
          </button>
        </div>
      </div>
    </div>
  );
};
