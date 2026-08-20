import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import {
  TrendingUp, PieChart as PieIcon, Award, DollarSign, Calendar, BarChart2,
  Target, Sparkles, ShieldAlert, Zap, Layers, ArrowUpRight, Activity, Flame, FileDown
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generatePortfolioReportPDF } from '../utils/pdfGenerator';

export const EstatisticasView: React.FC = () => {
  const { dividends, portfolio, fiis, getFormattedCurrency, getFormattedNumber, settings } = useApp();
  const [activeSubTab, setActiveSubTab] = useState<'mensal' | 'patrimonio' | 'fii' | 'setores' | 'metas'>('mensal');

  // Chart display options
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');
  const [targetIncome, setTargetIncome] = useState<number>(500); // R$ 500 / mês default goal

  // Chart color palette
  const COLORS = ['#00C853', '#00B0FF', '#7C4DFF', '#FF9100', '#FF1744', '#00E676', '#FFD600', '#E040FB', '#1DE9B6'];

  // Monthly aggregated data for 2026
  const monthLabels: Record<string, string> = {
    '2026-01': 'Jan',
    '2026-02': 'Fev',
    '2026-03': 'Mar',
    '2026-04': 'Abr',
    '2026-05': 'Mai',
    '2026-06': 'Jun',
    '2026-07': 'Jul',
    '2026-08': 'Ago'
  };

  const monthlyChartData = Object.keys(monthLabels).map(key => {
    const monthDivs = dividends.filter(d => d.monthYear === key);
    const total = monthDivs.reduce((acc, curr) => acc + curr.total, 0);
    return {
      monthKey: key,
      label: monthLabels[key],
      Proventos: settings.modoPrivacidade ? 0 : Number(total.toFixed(2))
    };
  });

  // Total Portfolio Current Value & Invested Cost
  const totalInvested = portfolio.reduce((acc, item) => acc + item.cotas * item.precoMedio, 0);
  const totalCurrentValue = portfolio.reduce((acc, item) => {
    const fii = fiis.find(f => f.ticker === item.ticker);
    const price = fii ? fii.precoAtual : item.precoMedio;
    return acc + item.cotas * price;
  }, 0);
  const capitalGain = totalCurrentValue - totalInvested;
  const capitalGainPercent = totalInvested > 0 ? (capitalGain / totalInvested) * 100 : 0;

  // Simulated Patrimony growth history over 8 months
  const patrimonyHistory = Object.keys(monthLabels).map((key, index) => {
    const progressFactor = (index + 1) / 8;
    const estimatedInvested = Math.round(totalInvested * (0.4 + 0.6 * progressFactor));
    const estimatedValuation = Math.round(totalCurrentValue * (0.38 + 0.62 * progressFactor));
    return {
      monthKey: key,
      label: monthLabels[key],
      CustoInvestido: settings.modoPrivacidade ? 0 : estimatedInvested,
      ValorPatrimonio: settings.modoPrivacidade ? 0 : estimatedValuation
    };
  });

  // Dividends by FII
  const fiiDividendTotals: Record<string, number> = {};
  dividends.forEach(d => {
    fiiDividendTotals[d.ticker] = (fiiDividendTotals[d.ticker] || 0) + d.total;
  });

  const fiiChartData = Object.entries(fiiDividendTotals)
    .map(([ticker, total]) => ({
      ticker,
      total: settings.modoPrivacidade ? 0 : Number(total.toFixed(2))
    }))
    .sort((a, b) => b.total - a.total);

  // Sector distribution from portfolio
  const sectorTotals: Record<string, number> = {};
  portfolio.forEach(item => {
    const fii = fiis.find(f => f.ticker === item.ticker);
    const seg = fii ? fii.segmento : 'Outros';
    const price = fii ? fii.precoAtual : item.precoMedio;
    const value = item.cotas * price;
    sectorTotals[seg] = (sectorTotals[seg] || 0) + value;
  });

  const sectorChartData = Object.entries(sectorTotals).map(([name, value]) => ({
    name,
    value: Number(value.toFixed(2)),
    percent: totalCurrentValue > 0 ? ((value / totalCurrentValue) * 100).toFixed(1) : '0'
  })).sort((a, b) => b.value - a.value);

  // Magic Number Calculation per Asset in Portfolio
  const magicNumberList = portfolio.map(item => {
    const fii = fiis.find(f => f.ticker === item.ticker);
    const lastDividend = fii?.ultimoProvento || 0.80;
    const currentPrice = fii?.precoAtual || 10.0;
    
    // Magic Number formula: Price per quota / Dividend per quota
    const magicNumber = lastDividend > 0 ? Math.ceil(currentPrice / lastDividend) : 100;
    const isMagicReached = item.cotas >= magicNumber;
    const progressToMagic = Math.min(100, Math.round((item.cotas / magicNumber) * 100));

    return {
      ticker: item.ticker,
      currentCotas: item.cotas,
      lastDividend,
      currentPrice,
      magicNumber,
      isMagicReached,
      progressToMagic,
      monthlyEarnings: item.cotas * lastDividend
    };
  }).sort((a, b) => b.progressToMagic - a.progressToMagic);

  // General KPIs
  const totalAccumulated = dividends.reduce((acc, d) => acc + d.total, 0);
  const totalMonthsCount = Object.keys(monthLabels).length;
  const averageMonthly = totalMonthsCount > 0 ? totalAccumulated / totalMonthsCount : 0;
  const annualizedDividends = averageMonthly * 12;
  const yieldOnCost = totalInvested > 0 ? (annualizedDividends / totalInvested) * 100 : 0;
  const currentYield = totalCurrentValue > 0 ? (annualizedDividends / totalCurrentValue) * 100 : 0;

  // Concentration Metrics
  const sortedPortfolioValues = [...portfolio].map(p => {
    const fii = fiis.find(f => f.ticker === p.ticker);
    return { ticker: p.ticker, value: p.cotas * (fii?.precoAtual || p.precoMedio) };
  }).sort((a, b) => b.value - a.value);

  const top1Weight = totalCurrentValue > 0 && sortedPortfolioValues[0] 
    ? ((sortedPortfolioValues[0].value / totalCurrentValue) * 100).toFixed(1) 
    : '0';
  const top3Weight = totalCurrentValue > 0 
    ? ((sortedPortfolioValues.slice(0, 3).reduce((acc, x) => acc + x.value, 0) / totalCurrentValue) * 100).toFixed(1) 
    : '0';

  // Target Income Calculator calculations
  const avgYieldDecimal = currentYield > 0 ? currentYield / 100 : 0.115; // default 11.5% a.a.
  const requiredPatrimonyForTarget = (targetIncome * 12) / avgYieldDecimal;
  const targetProgressPercent = Math.min(100, Math.round((averageMonthly / targetIncome) * 100));

  return (
    <div className="min-h-screen bg-transparent text-slate-100 pb-28 pt-6 px-4 max-w-md mx-auto">
      {/* Title Header & Export PDF */}
      <div className="text-center mb-5">
        <h1 className="text-2xl font-black tracking-tight text-white flex items-center justify-center gap-2">
          <TrendingUp className="w-6 h-6 text-emerald-400" />
          Estatísticas & Gráficos
        </h1>
        <p className="text-xs text-slate-400 mt-1">Análises detalhadas, metas e número mágico</p>

        <button
          onClick={() =>
            generatePortfolioReportPDF({
              portfolio,
              fiis,
              dividends,
              totalInvested,
              totalCurrentValue,
              averageMonthly
            })
          }
          className="mt-3 inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-4 py-2 rounded-xl text-xs transition shadow-lg shadow-emerald-500/20 active:scale-95"
        >
          <FileDown className="w-4 h-4 stroke-[2.5]" />
          <span>Exportar Relatório em PDF</span>
        </button>
      </div>

      {/* Primary KPI Header Summary */}
      <div className="grid grid-cols-2 gap-2.5 mb-5">
        <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-3 border border-slate-800/90 text-center shadow-md">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
            Proventos Acumulados
          </span>
          <span className="text-xl font-black text-emerald-400 mt-0.5 block">
            {getFormattedCurrency(totalAccumulated)}
          </span>
          <span className="text-[10px] text-slate-500 font-medium">8 meses em 2026</span>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-3 border border-slate-800/90 text-center shadow-md">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
            Média de Proventos
          </span>
          <span className="text-xl font-black text-sky-400 mt-0.5 block">
            {getFormattedCurrency(averageMonthly)}
          </span>
          <span className="text-[10px] text-slate-500 font-medium">/ mês em 2026</span>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-3 border border-slate-800/90 text-center shadow-md">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
            Yield on Cost (YoC)
          </span>
          <span className="text-xl font-black text-amber-400 mt-0.5 block">
            {settings.modoPrivacidade ? '•••%' : `${yieldOnCost.toFixed(2)}% a.a.`}
          </span>
          <span className="text-[10px] text-slate-500 font-medium">Sobre preço médio</span>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-3 border border-slate-800/90 text-center shadow-md">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
            Dividend Yield
          </span>
          <span className="text-xl font-black text-purple-400 mt-0.5 block">
            {settings.modoPrivacidade ? '•••%' : `${currentYield.toFixed(2)}% a.a.`}
          </span>
          <span className="text-[10px] text-slate-500 font-medium">Sobre valor atual</span>
        </div>
      </div>

      {/* Subtab Switcher */}
      <div className="bg-slate-900/90 border border-slate-800/90 p-1.5 rounded-2xl flex gap-1 mb-5 text-[11px] font-bold overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveSubTab('mensal')}
          className={`px-3 py-2 rounded-xl transition whitespace-nowrap flex items-center justify-center gap-1.5 flex-1 ${
            activeSubTab === 'mensal' ? 'bg-emerald-500 text-slate-950 font-black shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5" />
          Proventos
        </button>
        <button
          onClick={() => setActiveSubTab('patrimonio')}
          className={`px-3 py-2 rounded-xl transition whitespace-nowrap flex items-center justify-center gap-1.5 flex-1 ${
            activeSubTab === 'patrimonio' ? 'bg-emerald-500 text-slate-950 font-black shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          Evolução
        </button>
        <button
          onClick={() => setActiveSubTab('fii')}
          className={`px-3 py-2 rounded-xl transition whitespace-nowrap flex items-center justify-center gap-1.5 flex-1 ${
            activeSubTab === 'fii' ? 'bg-emerald-500 text-slate-950 font-black shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          Nº Mágico
        </button>
        <button
          onClick={() => setActiveSubTab('setores')}
          className={`px-3 py-2 rounded-xl transition whitespace-nowrap flex items-center justify-center gap-1.5 flex-1 ${
            activeSubTab === 'setores' ? 'bg-emerald-500 text-slate-950 font-black shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <PieIcon className="w-3.5 h-3.5" />
          Setores
        </button>
        <button
          onClick={() => setActiveSubTab('metas')}
          className={`px-3 py-2 rounded-xl transition whitespace-nowrap flex items-center justify-center gap-1.5 flex-1 ${
            activeSubTab === 'metas' ? 'bg-emerald-500 text-slate-950 font-black shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Target className="w-3.5 h-3.5" />
          Metas
        </button>
      </div>

      {/* TAB 1: MONTHLY DIVIDENDS CHART */}
      {activeSubTab === 'mensal' && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 text-slate-100 rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-800/90">
            <div className="flex justify-between items-center mb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-100">Fluxo Mensal de Proventos</h2>
                <p className="text-[11px] text-slate-400">Histórico de rendimentos recebidos em 2026</p>
              </div>
              <div className="flex bg-slate-950/80 p-0.5 rounded-lg text-xs font-semibold border border-slate-800">
                <button
                  onClick={() => setChartType('bar')}
                  className={`px-2.5 py-1 rounded-md text-[10px] transition ${
                    chartType === 'bar' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Barras
                </button>
                <button
                  onClick={() => setChartType('line')}
                  className={`px-2.5 py-1 rounded-md text-[10px] transition ${
                    chartType === 'line' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Linha
                </button>
              </div>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'bar' ? (
                  <BarChart data={monthlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={{ stroke: '#334155' }} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={{ stroke: '#334155' }} tickLine={false} />
                    <Tooltip
                      formatter={(val: any) => [
                        settings.modoPrivacidade ? 'R$ •••••' : `R$ ${Number(val).toFixed(2)}`,
                        'Proventos'
                      ]}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#f8fafc' }}
                    />
                    <Bar dataKey="Proventos" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                ) : (
                  <LineChart data={monthlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={{ stroke: '#334155' }} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={{ stroke: '#334155' }} tickLine={false} />
                    <Tooltip
                      formatter={(val: any) => [
                        settings.modoPrivacidade ? 'R$ •••••' : `R$ ${Number(val).toFixed(2)}`,
                        'Proventos'
                      ]}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#f8fafc' }}
                    />
                    <Line type="monotone" dataKey="Proventos" stroke="#10B981" strokeWidth={3} dot={{ r: 4, fill: '#10B981' }} />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Monthly Table Breakdown */}
          <div className="bg-slate-900/90 text-slate-100 rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-800/90">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Detalhamento de Proventos Mensais
            </h3>
            <div className="divide-y divide-slate-800/80 text-xs">
              {monthlyChartData.slice().reverse().map(m => (
                <div key={m.monthKey} className="py-2.5 flex justify-between items-center">
                  <span className="font-semibold text-slate-300">{monthLabels[m.monthKey]} de 2026</span>
                  <span className="font-extrabold text-emerald-400">
                    {getFormattedCurrency(m.Proventos)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PATRIMONY EVOLUTION & VALUATION */}
      {activeSubTab === 'patrimonio' && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 text-slate-100 rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-800/90">
            <div className="flex justify-between items-center mb-2">
              <div>
                <h2 className="text-sm font-bold text-slate-100">Evolução de Patrimônio vs Custo</h2>
                <p className="text-[11px] text-slate-400">Acompanhamento do valor total da carteira</p>
              </div>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${capitalGain >= 0 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-red-500/20 text-red-300 border border-red-500/30'}`}>
                {capitalGain >= 0 ? `+${capitalGainPercent.toFixed(1)}%` : `${capitalGainPercent.toFixed(1)}%`}
              </span>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={patrimonyHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={{ stroke: '#334155' }} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={{ stroke: '#334155' }} tickLine={false} />
                  <Tooltip
                    formatter={(val: any, name: any) => [
                      settings.modoPrivacidade ? 'R$ •••••' : `R$ ${Number(val).toLocaleString('pt-BR')}`,
                      name === 'ValorPatrimonio' ? 'Patrimônio Atual' : 'Custo Investido'
                    ]}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#f8fafc' }}
                  />
                  <Area type="monotone" dataKey="ValorPatrimonio" stroke="#38BDF8" fill="#38BDF8" fillOpacity={0.2} strokeWidth={2.5} />
                  <Area type="monotone" dataKey="CustoInvestido" stroke="#A78BFA" fill="#A78BFA" fillOpacity={0.1} strokeWidth={2} strokeDasharray="4 4" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex justify-center gap-4 text-[11px] pt-3 border-t border-slate-800">
              <div className="flex items-center gap-1.5 font-semibold text-sky-400">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
                <span>Patrimônio ({getFormattedCurrency(totalCurrentValue)})</span>
              </div>
              <div className="flex items-center gap-1.5 font-semibold text-purple-400">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
                <span>Custo ({getFormattedCurrency(totalInvested)})</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/90 text-slate-100 rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-800/90 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Resumo de Rentabilidade da Carteira
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Ganho de Capital</span>
                <span className={`font-extrabold text-sm ${capitalGain >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {getFormattedCurrency(capitalGain)}
                </span>
              </div>
              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Rendimento Total</span>
                <span className="font-extrabold text-sm text-sky-400">
                  {getFormattedCurrency(totalAccumulated + capitalGain)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MAGIC NUMBER & DIVIDEND RANKING */}
      {activeSubTab === 'fii' && (
        <div className="space-y-4">
          {/* Magic Number Concept Explainer Card */}
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 text-xs text-emerald-200 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-emerald-300 text-sm">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>O que é o Número Mágico?</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              É a quantidade de cotas necessária para que os proventos recebidos mensalmente comprem <strong className="text-emerald-300">1 nova cota inteira do próprio FII</strong> automaticamente, sem tirar dinheiro do bolso!
            </p>
          </div>

          {/* Magic Number List */}
          <div className="bg-slate-900/90 text-slate-100 rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-800/90 space-y-3">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Progresso do Número Mágico por FII
            </h2>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {magicNumberList.map(item => (
                <div key={item.ticker} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-100 text-base">{item.ticker}</span>
                        {item.isMagicReached ? (
                          <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1">
                            <Zap className="w-3 h-3 text-emerald-400 fill-emerald-400" />
                            Atingido!
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-semibold">
                            Cota: R$ {item.currentPrice.toFixed(2)}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Rendimento atual: <span className="text-slate-200 font-semibold">{getFormattedCurrency(item.monthlyEarnings)}</span> / mês
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-200 block">
                        {item.currentCotas} / {item.magicNumber} cotas
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">
                        (Faltam {Math.max(0, item.magicNumber - item.currentCotas)})
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        item.isMagicReached ? 'bg-emerald-400' : 'bg-sky-400'
                      }`}
                      style={{ width: `${item.progressToMagic}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SECTORS & CONCENTRATION RISK */}
      {activeSubTab === 'setores' && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 text-slate-100 rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-800/90">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">
              Distribuição da Carteira por Setor
            </h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sectorChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {sectorChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => [
                      settings.modoPrivacidade ? 'R$ •••••' : `R$ ${Number(val).toFixed(2)}`,
                      'Alocado'
                    ]}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#f8fafc' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 text-[11px]">
              {sectorChartData.map((entry, index) => (
                <div key={entry.name} className="flex items-center justify-between p-2 bg-slate-950/60 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-1.5 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="font-semibold text-slate-300 truncate">{entry.name}</span>
                  </div>
                  <span className="font-extrabold text-slate-100">{entry.percent}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Concentration & Diversification Health Check */}
          <div className="bg-slate-900/90 text-slate-100 rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-800/90 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Saúde da Diversificação</span>
              <span className="text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded text-[10px] font-bold">
                {portfolio.length} Ativos
              </span>
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Maior Posição</span>
                <span className="font-bold text-slate-100 text-sm">{top1Weight}% da carteira</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">({sortedPortfolioValues[0]?.ticker})</span>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Top 3 Ativos</span>
                <span className="font-bold text-slate-100 text-sm">{top3Weight}% do total</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Soma das 3 maiores</span>
              </div>
            </div>

            <div className="bg-sky-500/10 border border-sky-500/20 p-3 rounded-xl text-xs text-sky-200">
              <p className="font-bold text-[11px] mb-0.5 text-sky-300">💡 Dica de Diversificação:</p>
              <p className="text-[11px] leading-relaxed text-slate-300">
                Sua carteira possui {sectorChartData.length} segmentos diferentes. Uma boa diversificação reduz o risco de oscilações de mercado.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PASSIVE INCOME GOAL SIMULATOR */}
      {activeSubTab === 'metas' && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 text-slate-100 rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-800/90 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-100">Simulador de Meta de Renda</h2>
                <p className="text-[11px] text-slate-400">Defina seu objetivo mensal de proventos</p>
              </div>
              <Target className="w-6 h-6 text-emerald-400" />
            </div>

            {/* Slider control */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-400">Sua Meta Mensal:</label>
                <span className="text-lg font-black text-emerald-400">
                  R$ {targetIncome.toLocaleString('pt-BR')},00 /mês
                </span>
              </div>
              <input
                type="range"
                min="100"
                max="10000"
                step="100"
                value={targetIncome}
                onChange={e => setTargetIncome(Number(e.target.value))}
                className="w-full accent-emerald-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
                <span>R$ 100</span>
                <span>R$ 2.500</span>
                <span>R$ 5.000</span>
                <span>R$ 10.000</span>
              </div>
            </div>

            {/* Progress Bar towards target */}
            <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-400">Média Atual Recebida:</span>
                <span className="font-extrabold text-slate-100">{getFormattedCurrency(averageMonthly)}</span>
              </div>
              <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${targetProgressPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-emerald-400">{targetProgressPercent}% Concluído</span>
                <span className="text-slate-400">
                  Faltam {getFormattedCurrency(Math.max(0, targetIncome - averageMonthly))} /mês
                </span>
              </div>
            </div>

            {/* Patrimony Needed Calculation */}
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider block">
                Patrimônio Estimado Necessário
              </span>
              <p className="text-2xl font-black text-emerald-400">
                {getFormattedCurrency(requiredPatrimonyForTarget)}
              </p>
              <p className="text-[10px] text-slate-300 font-medium">
                Considerando o Yield médio da sua carteira de {currentYield > 0 ? currentYield.toFixed(2) : '11.5'}% a.a.
              </p>
            </div>
          </div>

          {/* Freedom Milestones */}
          <div className="bg-slate-900/90 text-slate-100 rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-800/90 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Marcos de Independência Financeira
            </h3>

            <div className="space-y-2 text-xs">
              {[
                { title: 'Conta de Luz & Água', value: 150, emoji: '⚡' },
                { title: 'Supermercado Mensal', value: 800, emoji: '🛒' },
                { title: 'Aluguel / Moradia', value: 2000, emoji: '🏡' },
                { title: 'Viver de Renda Passiva', value: 5000, emoji: '🚀' }
              ].map(m => {
                const reached = averageMonthly >= m.value;
                const percent = Math.min(100, Math.round((averageMonthly / m.value) * 100));

                return (
                  <div key={m.title} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="flex justify-between items-center font-bold">
                      <span className="text-slate-200 flex items-center gap-2">
                        <span>{m.emoji}</span>
                        {m.title} (R$ {m.value})
                      </span>
                      {reached ? (
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-extrabold">
                          Conquistado! 🎉
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-semibold">{percent}%</span>
                      )}
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          reached ? 'bg-emerald-400' : 'bg-sky-400'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

