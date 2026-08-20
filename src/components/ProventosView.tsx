import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Calendar, CheckCircle2, Globe, RefreshCw, Sparkles, WifiOff, Clock, FileCheck2, HelpCircle, AlertCircle, Info, TrendingUp, BarChart2, DollarSign, Percent } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PortfolioItem } from '../types';
import { getFiiSchedule } from '../utils/fiiSchedule';
import { AssetProventosDetailModal } from './AssetProventosDetailModal';
import { getAsset12MonthAnalysis } from '../utils/dividendHistory';

export const ProventosView: React.FC = () => {
  const {
    dividends,
    selectedMonth,
    setSelectedMonth,
    getFormattedCurrency,
    getFormattedNumber,
    portfolio,
    fiis,
    settings,
    effectiveSettings,
    isSyncingNet,
    isOnline,
    lastSyncTime,
    syncStatusMessage,
    syncProventosFromNet
  } = useApp();

  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [selectedAssetForModal, setSelectedAssetForModal] = useState<string | null>(null);

  // Available months list
  const availableMonths = [
    { value: '2026-08', label: 'AGOSTO DE 2026' },
    { value: '2026-07', label: 'JULHO DE 2026' },
    { value: '2026-06', label: 'JUNHO DE 2026' },
    { value: '2026-05', label: 'MAIO DE 2026' },
    { value: '2026-04', label: 'ABRIL DE 2026' },
    { value: '2026-03', label: 'MARÇO DE 2026' },
    { value: '2026-02', label: 'FEVEREIRO DE 2026' },
    { value: '2026-01', label: 'JANEIRO DE 2026' }
  ];

  // Helper to determine if an asset has official Fundos.NET information available
  const isPrioritizeFundosNet = (effectiveSettings || settings)?.consultarFundosNetPrioritario !== false;
  const isUsePrevisao = (effectiveSettings || settings)?.usarPrevisao === true;

  // Derive list of proventos for the selected month strictly for assets registered in the portfolio
  const monthDividends = (() => {
    // Set of tickers currently active in user's portfolio
    const activePortfolioMap = new Map<string, PortfolioItem>(
      portfolio.filter(p => p.cotas > 0).map(p => [p.ticker.toUpperCase(), p])
    );

    // Filter recorded dividends to ONLY include active portfolio tickers
    const recordedDivs = dividends.filter(
      d => d.monthYear === selectedMonth && activePortfolioMap.has(d.ticker.toUpperCase())
    );

    const updatedRecorded = recordedDivs.map(d => {
      const pItem = activePortfolioMap.get(d.ticker.toUpperCase());
      const cotas = pItem ? pItem.cotas : d.cotas;
      const proventoPorCota = d.proventoPorCota;
      const schedule = getFiiSchedule(d.ticker, d.monthYear);

      const isReceived = schedule.status === 'RECEBIDO';
      
      // Quando a opção de priorizar Fundos.NET está ativa, os proventos cujo anúncio (Data-Com) já ocorreu são Oficiais CVM.
      // Se a Data-Com ainda não chegou (ex: fundos Suno no dia 15), exibe como Previsão estatutária até a data do informe.
      let inferredFonte: 'FUNDOS_NET' | 'PREVISAO' | 'MANUAL' = 'PREVISAO';
      if (d.fonte === 'MANUAL') {
        inferredFonte = 'MANUAL';
      } else if (isPrioritizeFundosNet) {
        inferredFonte = (schedule.hasAnnounced || isReceived) ? 'FUNDOS_NET' : 'PREVISAO';
      } else {
        inferredFonte = d.fonte || (isReceived ? 'FUNDOS_NET' : 'PREVISAO');
      }

      return {
        ...d,
        cotas,
        total: cotas * proventoPorCota,
        dataPagamento: d.dataPagamento && d.dataPagamento.includes(' de ') ? d.dataPagamento : schedule.dataPagamento,
        dataBase: d.dataBase && d.dataBase.includes(' de ') ? d.dataBase : schedule.dataBase,
        status: schedule.status,
        payDayNum: schedule.payDayNum,
        daysRemaining: schedule.daysRemaining,
        statusLabel: schedule.statusLabel,
        fonte: inferredFonte
      };
    });

    // Find any portfolio assets missing from recordedDivs for the selected month
    const recordedTickers = new Set(updatedRecorded.map(d => d.ticker.toUpperCase()));
    const missingPortfolioItems = portfolio.filter(
      item => item.cotas > 0 && !recordedTickers.has(item.ticker.toUpperCase())
    );

    const candidateDivs = missingPortfolioItems.map(item => {
      const fiiData = fiis.find(f => f.ticker.toUpperCase() === item.ticker.toUpperCase());
      const proventoPorCota = fiiData?.ultimoProvento && fiiData.ultimoProvento > 0 ? fiiData.ultimoProvento : 0.10;
      const schedule = getFiiSchedule(item.ticker, selectedMonth);
      const isReceived = schedule.status === 'RECEBIDO';

      // Consulta como padrão Fundos.NET: se o informe oficial do mês já foi divulgado, exibe Oficial CVM, senão Previsão
      const useFundosNet = isPrioritizeFundosNet ? (schedule.hasAnnounced || isReceived) : isReceived;

      return {
        id: `cand-${item.ticker}-${selectedMonth}`,
        ticker: item.ticker,
        monthYear: selectedMonth,
        cotas: item.cotas,
        proventoPorCota,
        total: item.cotas * proventoPorCota,
        dataPagamento: schedule.dataPagamento,
        dataBase: schedule.dataBase,
        tipo: 'Rendimento',
        status: schedule.status,
        payDayNum: schedule.payDayNum,
        daysRemaining: schedule.daysRemaining,
        statusLabel: schedule.statusLabel,
        fonte: (useFundosNet ? 'FUNDOS_NET' : 'PREVISAO') as 'FUNDOS_NET' | 'PREVISAO'
      };
    });

    const combined = [...updatedRecorded, ...candidateDivs];

    // Final strict filter: ONLY active portfolio assets, sorted by payment date ascending
    return combined
      .filter(item => activePortfolioMap.has(item.ticker.toUpperCase()))
      .sort((a, b) => {
        const dayA = a.payDayNum ?? parseInt(a.dataPagamento, 10) ?? 99;
        const dayB = b.payDayNum ?? parseInt(b.dataPagamento, 10) ?? 99;
        if (dayA !== dayB) {
          return dayA - dayB;
        }
        return a.ticker.localeCompare(b.ticker);
      });
  })();

  // Calculate totals: Total vs Received vs Pending (Falta receber)
  // Se usarPrevisao estiver desligado (padrão), somamos apenas proventos com informe oficial protocolado ou já recebidos
  const totalMonth = monthDividends.reduce((acc, curr) => {
    const isReceived = curr.status === 'RECEBIDO';
    const isOficial = curr.fonte === 'FUNDOS_NET' || curr.fonte === 'MANUAL' || isReceived;
    if (!isOficial && !isUsePrevisao) {
      return acc;
    }
    return acc + curr.total;
  }, 0);

  const totalReceived = monthDividends
    .filter(d => d.status === 'RECEBIDO')
    .reduce((acc, curr) => acc + curr.total, 0);

  const totalPending = monthDividends
    .filter(d => {
      if (d.status !== 'A RECEBER') return false;
      const isOficial = d.fonte === 'FUNDOS_NET' || d.fonte === 'MANUAL';
      if (!isOficial && !isUsePrevisao) return false;
      return true;
    })
    .reduce((acc, curr) => acc + curr.total, 0);

  const pendingAnnouncementCount = monthDividends.filter(d => {
    const isReceived = d.status === 'RECEBIDO';
    const isOficial = d.fonte === 'FUNDOS_NET' || d.fonte === 'MANUAL' || isReceived;
    return !isOficial;
  }).length;

  const toggleExpand = (id: string) => {
    setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const currentMonthLabel = availableMonths.find(m => m.value === selectedMonth)?.label || 'AGOSTO DE 2026';

  return (
    <div className="min-h-screen bg-transparent text-slate-100 pb-28 pt-6 px-4 max-w-md mx-auto">
      {/* Month Picker Header with compact Sync button */}
      <div className="flex flex-col items-center justify-center text-center mt-2 mb-4">
        <div className="flex items-center justify-center gap-2">
          <div className="relative inline-block">
            <select
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
              className="appearance-none bg-slate-900/90 font-medium text-xs tracking-wider text-slate-200 border border-slate-800 rounded-full px-4 py-1.5 pr-8 focus:outline-none focus:border-emerald-500/50 cursor-pointer uppercase text-center shadow-sm"
            >
              {availableMonths.map(m => (
                <option key={m.value} value={m.value} className="bg-slate-900 text-slate-100">
                  PROVENTOS DE {m.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-3 top-2.5 text-slate-400 pointer-events-none" />
          </div>

          {/* Botão de sincronização reduzido apenas para o símbolo de atualizar */}
          <button
            onClick={() => syncProventosFromNet()}
            disabled={isSyncingNet || !isOnline}
            title={
              !isOnline
                ? 'Modo Offline: Cache de Proventos Ativo'
                : isSyncingNet
                ? 'Sincronizando com Fundos.NET (CVM/B3)...'
                : 'Sincronizar com Fundos.NET (CVM/B3)'
            }
            aria-label="Sincronizar com Fundos.NET"
            className="w-8 h-8 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-emerald-400 flex items-center justify-center transition active:scale-90 disabled:opacity-50 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncingNet ? 'animate-spin text-emerald-400' : 'text-emerald-400'}`} />
          </button>
        </div>

        {/* Total Big Hero Card */}
        <div className="mt-4 w-full bg-slate-900/80 backdrop-blur-md rounded-2xl p-5 text-center border border-slate-800/90 shadow-lg">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Total de Proventos no Mês
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-white mt-1">
            {getFormattedCurrency(totalMonth)}
          </h1>

          {/* Valorações discretas: Recebido e A receber */}
          <div className="mt-3 inline-flex items-center gap-3 bg-slate-950/70 px-4 py-1.5 rounded-full border border-slate-800 text-xs text-slate-300 shadow-inner">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-medium">Recebido:</span>
              <span className="font-extrabold text-emerald-400">
                {getFormattedCurrency(totalReceived)}
              </span>
            </div>
            <span className="text-slate-700">•</span>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-medium">A receber:</span>
              <span className="font-extrabold text-amber-400">
                {getFormattedCurrency(totalPending)}
              </span>
            </div>
          </div>

          {/* Indicador sutil de ativos que ainda aguardam informe oficial quando a previsão está desativada */}
          {pendingAnnouncementCount > 0 && !isUsePrevisao && (
            <div className="mt-3 flex justify-center">
              <span className="inline-flex items-center gap-1.5 text-[10px] bg-amber-500/15 text-amber-300 border border-amber-500/30 px-3 py-0.5 rounded-full font-medium">
                <Clock className="w-3 h-3 text-amber-400" />
                {pendingAnnouncementCount} {pendingAnnouncementCount === 1 ? 'ativo aguarda informe oficial CVM' : 'ativos aguardam informe oficial CVM'}
              </span>
            </div>
          )}

          {/* Feedback discreto de sincronização / status */}
          <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-col items-center gap-1">
            {!isOnline && (
              <div className="bg-amber-500/15 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1.5">
                <WifiOff className="w-3 h-3 text-amber-400" />
                <span>Offline (cache ativo)</span>
              </div>
            )}

            {lastSyncTime && (
              <span className="text-[10px] text-slate-400 flex items-center gap-1.5 font-medium">
                <Globe className="w-3 h-3 text-emerald-400" />
                Fundos.NET: {lastSyncTime}
              </span>
            )}

            {syncStatusMessage && (
              <div className="bg-emerald-500 text-slate-950 font-black text-[11px] px-3 py-1 rounded-lg shadow-md animate-bounce mt-1">
                {syncStatusMessage}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dividends Cards List */}
      <div className="space-y-3.5">
        {monthDividends.length === 0 ? (
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 shadow-sm">
            <p className="text-sm">Nenhum provento registrado para os ativos da sua carteira neste mês.</p>
          </div>
        ) : (
          monthDividends.map(div => {
            const isExpanded = !!expandedCards[div.id];
            const isReceived = div.status === 'RECEBIDO';
            // Se a fonte é FUNDOS_NET ou o provento já foi recebido, é considerado Oficial CVM
            const isOficialFundosNet = div.fonte === 'FUNDOS_NET' || div.fonte === 'MANUAL' || isReceived;
            const isPrevisao = !isOficialFundosNet;
            const showAsUninformed = isPrevisao && !isUsePrevisao;

            return (
              <div
                key={div.id}
                className="bg-slate-900/90 text-slate-100 rounded-2xl overflow-hidden shadow-md border border-slate-800/90 transition-all duration-200 hover:border-slate-700/80"
              >
                {/* Header Section */}
                <div className="p-4 sm:p-5 pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h2 className="text-lg font-black text-slate-100 tracking-wide">
                          {div.ticker}
                        </h2>
                        {/* Ícone discreto logo na frente do nome do ativo para expandir histórico 12M, PM, Preço Atual e comparativo DY */}
                        <button
                          id={`btn-info-${div.ticker}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedAssetForModal(div.ticker);
                          }}
                          title={`Ver histórico de 12 meses, Preço Atual, Preço Médio e Comparativo de DY de ${div.ticker}`}
                          aria-label={`Mais informações e histórico de ${div.ticker}`}
                          className="p-1 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition active:scale-90"
                        >
                          <Info className="w-4 h-4" />
                        </button>
                        {/* Selo: Oficial CVM vs Previsão vs Ainda não informado */}
                        {isOficialFundosNet ? (
                          <span
                            title="Provento oficial protocolado no sistema Fundos.NET / CVM"
                            className="inline-flex items-center gap-1 text-[9.5px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 uppercase tracking-tight"
                          >
                            <FileCheck2 className="w-2.5 h-2.5 text-emerald-400" />
                            <span>Oficial CVM</span>
                          </span>
                        ) : showAsUninformed ? (
                          <span
                            title="O comunicado oficial ainda não foi divulgado pela administradora no Fundos.NET / CVM"
                            className="inline-flex items-center gap-1 text-[9.5px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 uppercase tracking-tight"
                          >
                            <Clock className="w-2.5 h-2.5 text-amber-400" />
                            <span>Aguardando CVM</span>
                          </span>
                        ) : (
                          <span
                            title="Provento estimado por estatuto/histórico enquanto o informe oficial não é protocolado no Fundos.NET"
                            className="inline-flex items-center gap-1 text-[9.5px] font-semibold px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30 uppercase tracking-tight"
                          >
                            <HelpCircle className="w-2.5 h-2.5 text-sky-400" />
                            <span>Previsão</span>
                          </span>
                        )}
                      </div>

                      {showAsUninformed ? (
                        <p className="text-xs text-amber-300/90 font-medium mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                          <span>Ainda não informado</span>
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400 font-medium mt-1">
                          Rendimento: <span className="text-slate-200 font-semibold">R$ {div.proventoPorCota.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</span>
                        </p>
                      )}

                      <p className="text-[11px] text-slate-400 font-medium mt-1 flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        <span>
                          {showAsUninformed ? 'Previsão de Pagamento: ' : 'Pagamento: '}
                          <strong className="text-slate-200 font-semibold">{div.dataPagamento}</strong>
                        </span>
                      </p>
                    </div>

                    <div className="text-right flex flex-col items-end">
                      {showAsUninformed ? (
                        <span className="text-xs font-bold text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
                          Aguardando
                        </span>
                      ) : (
                        <span className="text-lg font-bold text-emerald-400">
                          {getFormattedCurrency(div.total)}
                        </span>
                      )}

                      <span className={`inline-flex items-center gap-1 text-[9.5px] font-bold px-2 py-0.5 rounded-md mt-1.5 tracking-wider uppercase whitespace-nowrap ${
                        div.status === 'RECEBIDO'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : showAsUninformed
                          ? 'bg-slate-800 text-slate-400 border border-slate-700'
                          : div.statusLabel === 'Paga hoje'
                          ? 'bg-emerald-500 text-slate-950 font-black shadow-sm'
                          : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                      }`}>
                        {div.status === 'RECEBIDO' ? (
                          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                        ) : (
                          <Clock className="w-2.5 h-2.5 text-amber-400" />
                        )}
                        <span>
                          {div.status === 'RECEBIDO'
                            ? 'RECEBIDO'
                            : showAsUninformed
                            ? 'NÃO INFORMADO'
                            : (div.statusLabel || div.status)}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (() => {
                  const pItem = portfolio.find(p => p.ticker.toUpperCase() === div.ticker.toUpperCase());
                  const fiiItem = fiis.find(f => f.ticker.toUpperCase() === div.ticker.toUpperCase());
                  const analysis = getAsset12MonthAnalysis(div.ticker, selectedMonth, fiiItem, pItem, dividends);

                  return (
                    <div className="px-5 py-3.5 border-t border-slate-800/80 bg-slate-950/60 text-xs space-y-2.5 text-slate-300">
                      {/* Cotação & Preço Médio */}
                      <div className="bg-slate-900/90 rounded-xl p-2.5 border border-slate-800/80 grid grid-cols-2 gap-2 text-center">
                        <div className="p-1">
                          <span className="text-[10px] text-slate-400 font-medium block">Preço Atual</span>
                          <span className="font-extrabold text-white text-xs mt-0.5 block">
                            {getFormattedCurrency(analysis.precoAtual)}
                          </span>
                        </div>
                        <div className="p-1 border-l border-slate-800">
                          <span className="text-[10px] text-slate-400 font-medium block">Preço Médio (PM)</span>
                          <span className={`font-extrabold text-xs mt-0.5 block ${
                            analysis.precoMedio !== null ? 'text-emerald-400' : 'text-slate-500'
                          }`}>
                            {analysis.precoMedio !== null ? getFormattedCurrency(analysis.precoMedio) : 'Não cadastrado'}
                          </span>
                        </div>
                      </div>

                      {/* Comparativo de DY */}
                      <div className="bg-slate-900/90 rounded-xl p-2.5 border border-slate-800/80 space-y-1.5">
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="text-slate-400">DY no Preço Atual (Mercado 12M):</span>
                          <span className="font-bold text-slate-100">{analysis.dyPrecoAtual.toFixed(2).replace('.', ',')}% a.a.</span>
                        </div>
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="text-slate-400">DY no Preço Médio (Yield on Cost):</span>
                          {analysis.dyPrecoMedio !== null ? (
                            <span className="font-extrabold text-emerald-400 flex items-center gap-1">
                              {analysis.dyPrecoMedio.toFixed(2).replace('.', ',')}% a.a.
                              {analysis.dyDiff !== null && (
                                <span className={`text-[9px] px-1 py-0.2 rounded font-bold ${
                                  analysis.isYieldOnCostSuperior
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-amber-500/20 text-amber-300'
                                }`}>
                                  {analysis.dyDiff >= 0 ? `+${analysis.dyDiff.toFixed(1)}%` : `${analysis.dyDiff.toFixed(1)}%`}
                                </span>
                              )}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-500 font-medium">Requer PM</span>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-slate-400">Cotas</span>
                        <span className="font-semibold text-slate-200">
                          {getFormattedNumber(div.cotas)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Provento por cota</span>
                        <span className="font-semibold text-slate-200">
                          {showAsUninformed
                            ? 'Ainda não informado pela administradora'
                            : `R$ ${div.proventoPorCota.toFixed(4).replace('.', ',')}`}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Data do pagamento</span>
                        <span className="font-semibold text-slate-200">
                          {div.dataPagamento} {showAsUninformed && '(previsão estatutária)'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Tipo</span>
                        <span className="font-semibold text-slate-200">{div.tipo}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Data com / Data base</span>
                        <span className="font-semibold text-slate-200">
                          {div.dataBase} {showAsUninformed && '(aguardando informe oficial)'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-1.5 border-t border-slate-800">
                        <span className="text-slate-400">Origem da Data & Valor</span>
                        <span className={`font-semibold px-2 py-0.5 rounded text-[10.5px] ${
                          isOficialFundosNet
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : showAsUninformed
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                        }`}>
                          {isOficialFundosNet
                            ? 'Oficial Fundos.NET / CVM'
                            : showAsUninformed
                            ? 'Ainda não informado no CVM'
                            : 'Previsão estatutária'}
                        </span>
                      </div>

                      {/* Botão de Histórico 12 Meses */}
                      <div className="pt-2">
                        <button
                          id={`btn-open-history-${div.ticker}`}
                          onClick={() => setSelectedAssetForModal(div.ticker)}
                          className="w-full py-2 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                        >
                          <BarChart2 className="w-3.5 h-3.5" />
                          <span>Ver Histórico dos Últimos 12 Meses & Gráfico</span>
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* Toggle Details Button */}
                <button
                  onClick={() => toggleExpand(div.id)}
                  className="w-full bg-slate-800/60 hover:bg-slate-800 text-slate-300 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition border-t border-slate-800/50"
                >
                  {isExpanded ? (
                    <>
                      <span>Menos detalhes</span>
                      <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                    </>
                  ) : (
                    <>
                      <span>Mais detalhes</span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    </>
                  )}
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Modal de Análise e Histórico de 12M do Ativo */}
      {selectedAssetForModal && (
        <AssetProventosDetailModal
          ticker={selectedAssetForModal}
          selectedMonth={selectedMonth}
          fii={fiis.find(f => f.ticker.toUpperCase() === selectedAssetForModal.toUpperCase())}
          portfolioItem={portfolio.find(p => p.ticker.toUpperCase() === selectedAssetForModal.toUpperCase())}
          allDividends={dividends}
          getFormattedCurrency={getFormattedCurrency}
          getFormattedNumber={getFormattedNumber}
          onClose={() => setSelectedAssetForModal(null)}
        />
      )}
    </div>
  );
};
