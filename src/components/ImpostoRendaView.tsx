import React, { useState } from 'react';
import { FileText, Download, Copy, Check, Upload, Plus, Trash2, ShieldCheck, Sparkles, FileDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrokerageNote } from '../types';
import { generateTaxReportPDF } from '../utils/pdfGenerator';
import { getOfficialFiiMetadata, getOfficialFiiCnpj } from '../utils/fiiDatabase';

export const ImpostoRendaView: React.FC = () => {
  const {
    portfolio,
    fiis,
    dividends,
    notes,
    addBrokerageNote,
    importNotesBatch,
    getFormattedCurrency,
    getFormattedNumber
  } = useApp();

  const [activeTab, setActiveTab] = useState<'ir_bens' | 'ir_rendimentos' | 'importar_notas'>('ir_bens');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form state for manual note entry
  const [ticker, setTicker] = useState('GARE11');
  const [operacao, setOperacao] = useState<'COMPRA' | 'VENDA'>('COMPRA');
  const [quantidade, setQuantidade] = useState(100);
  const [precoUnitario, setPrecoUnitario] = useState(8.95);
  const [corretora, setCorretora] = useState('XP Investimentos');
  const [dataNota, setDataNota] = useState('2026-08-01');
  const [taxas, setTaxas] = useState(1.50);

  // Batch paste state
  const [pasteText, setPasteText] = useState('');
  const [showBatchModal, setShowBatchModal] = useState(false);

  const handleAddSingleNote = (e: React.FormEvent) => {
    e.preventDefault();
    const total = quantidade * precoUnitario + taxas;
    addBrokerageNote({
      data: dataNota,
      corretora,
      operacao,
      ticker,
      quantidade: Number(quantidade),
      precoUnitario: Number(precoUnitario),
      taxas: Number(taxas),
      total
    });
    alert('Nota de corretagem importada com sucesso!');
  };

  const handleParseBatchText = () => {
    if (!pasteText.trim()) return;
    const lines = pasteText.split('\n');
    const parsedNotes: Omit<BrokerageNote, 'id'>[] = [];

    lines.forEach(line => {
      // Example line: COMPRA GARE11 100 8.95 XP 2026-08-01
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 4) {
        const op = parts[0].toUpperCase() === 'VENDA' ? 'VENDA' : 'COMPRA';
        const tick = parts[1].toUpperCase();
        const qty = parseInt(parts[2]) || 10;
        const price = parseFloat(parts[3].replace(',', '.')) || 10.0;
        const corr = parts[4] || 'XP Investimentos';
        const dt = parts[5] || '2026-08-10';

        parsedNotes.push({
          data: dt,
          corretora: corr,
          operacao: op,
          ticker: tick,
          quantidade: qty,
          precoUnitario: price,
          taxas: 0.0,
          total: qty * price
        });
      }
    });

    if (parsedNotes.length > 0) {
      importNotesBatch(parsedNotes);
      setPasteText('');
      setShowBatchModal(false);
      alert(`${parsedNotes.length} nota(s) importada(s) com sucesso!`);
    } else {
      alert('Não foi possível reconhecer o formato. Tente no formato: COMPRA TICKER QUANTIDADE PRECO CORRETORA');
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Build Bens e Direitos data
  const irBensData = portfolio.map(item => {
    const fii = fiis.find(f => f.ticker === item.ticker);
    const meta = getOfficialFiiMetadata(item.ticker);
    const cnpj = (fii && fii.cnpj && fii.cnpj !== '00.000.000/0001-00') ? fii.cnpj : meta.cnpj;
    const nome = (fii && fii.nome && fii.nome !== item.ticker && fii.nome !== `${item.ticker} FII`) ? fii.nome : meta.nome;
    const total2026 = item.cotas * item.precoMedio;

    // Simulation of 2025 position (e.g. 70% of current)
    const cotas2025 = Math.floor(item.cotas * 0.7);
    const total2025 = cotas2025 * item.precoMedio;

    const discriminacao = `${item.cotas} COTAS DO FUNDO DE INVESTIMENTO IMOBILIÁRIO ${item.ticker} (${nome}), CNPJ: ${cnpj}, CUSTODIADAS NA CORRETORA XP INVESTIMENTOS. PREÇO MÉDIO DE AQUISIÇÃO: R$ ${item.precoMedio.toFixed(2).replace('.', ',')}. CUSTO TOTAL DE AQUISIÇÃO: R$ ${total2026.toFixed(2).replace('.', ',')}.`;

    return {
      ticker: item.ticker,
      nome,
      cnpj,
      cotas2025,
      total2025,
      cotas2026: item.cotas,
      total2026,
      precoMedio: item.precoMedio,
      discriminacao
    };
  });

  // Build Rendimentos Isentos (Dividends per FII in 2026)
  const dividendsPerFii: Record<string, number> = {};
  dividends.forEach(d => {
    dividendsPerFii[d.ticker] = (dividendsPerFii[d.ticker] || 0) + d.total;
  });

  const irRendimentosData = Object.entries(dividendsPerFii).map(([t, val]) => {
    const fii = fiis.find(f => f.ticker === t);
    const meta = getOfficialFiiMetadata(t);
    const cnpj = (fii && fii.cnpj && fii.cnpj !== '00.000.000/0001-00') ? fii.cnpj : meta.cnpj;
    const nome = (fii && fii.nome && fii.nome !== t && fii.nome !== `${t} FII`) ? fii.nome : meta.nome;
    return {
      ticker: t,
      nome,
      cnpj,
      totalRendimentos: val
    };
  });

  return (
    <div className="min-h-screen bg-transparent text-slate-100 pb-28 pt-6 px-4 max-w-md mx-auto">
      {/* Title & PDF Export Button */}
      <div className="text-center mb-5">
        <h1 className="text-2xl font-black tracking-tight text-white flex items-center justify-center gap-2">
          <FileText className="w-6 h-6 text-emerald-400" />
          Imposto de Renda & Notas
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Importe notas e gere informe oficial para a Declaração de I.R.
        </p>

        <button
          onClick={() => generateTaxReportPDF({ portfolio, fiis, dividends, notes })}
          className="mt-3 inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-4 py-2.5 rounded-xl text-xs transition shadow-lg shadow-emerald-500/20 active:scale-95"
        >
          <FileDown className="w-4 h-4 stroke-[2.5]" />
          <span>Baixar Informe Completo em PDF</span>
        </button>
      </div>

      {/* Main Tabs */}
      <div className="bg-slate-900/90 border border-slate-800/90 p-1 rounded-2xl flex gap-1 mb-5 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('ir_bens')}
          className={`flex-1 py-2.5 rounded-xl transition ${
            activeTab === 'ir_bens' ? 'bg-emerald-500 text-slate-950 font-black shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Bens e Direitos
        </button>
        <button
          onClick={() => setActiveTab('ir_rendimentos')}
          className={`flex-1 py-2.5 rounded-xl transition ${
            activeTab === 'ir_rendimentos' ? 'bg-emerald-500 text-slate-950 font-black shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Rend. Isentos
        </button>
        <button
          onClick={() => setActiveTab('importar_notas')}
          className={`flex-1 py-2.5 rounded-xl transition ${
            activeTab === 'importar_notas' ? 'bg-emerald-500 text-slate-950 font-black shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Importar Notas
        </button>
      </div>

      {/* TAB 1: Bens e Direitos */}
      {activeTab === 'ir_bens' && (
        <div className="space-y-4">
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-3.5 text-xs text-emerald-200 flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Copie os textos abaixo e cole diretamente no programa do <strong className="text-emerald-300">Imposto de Renda da Receita Federal</strong> (Grupo 07 - FIIs, Código 03).
            </p>
          </div>

          {irBensData.map(asset => (
            <div key={asset.ticker} className="bg-slate-900/90 text-slate-100 border border-slate-800/90 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3">
              <div className="flex justify-between items-start border-b border-slate-800 pb-2.5">
                <div>
                  <h3 className="text-lg font-black text-white">{asset.ticker}</h3>
                  <p className="text-[11px] text-slate-400 font-medium">{asset.nome}</p>
                </div>
                <span className="text-xs font-mono bg-slate-950/80 border border-slate-800 px-2.5 py-1 rounded-lg text-slate-300 font-semibold">
                  CNPJ: {asset.cnpj}
                </span>
              </div>

              {/* Positions grid */}
              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">
                    Situação em 31/12/2025
                  </span>
                  <span className="font-bold text-slate-200 mt-0.5 block">
                    {getFormattedCurrency(asset.total2025)} <span className="text-slate-400 font-normal">({asset.cotas2025} cotas)</span>
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">
                    Situação em 31/12/2026
                  </span>
                  <span className="font-bold text-emerald-400 mt-0.5 block">
                    {getFormattedCurrency(asset.total2026)} <span className="text-slate-400 font-normal">({asset.cotas2026} cotas)</span>
                  </span>
                </div>
              </div>

              {/* Discriminação Text Box */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Texto da Discriminação (Receita Federal)
                </span>
                <p className="text-xs text-slate-300 bg-slate-950/80 p-3 rounded-xl font-mono leading-relaxed border border-slate-800 selection:bg-emerald-500/30">
                  {asset.discriminacao}
                </p>
              </div>

              {/* Copy Button */}
              <button
                onClick={() => copyToClipboard(asset.discriminacao, asset.ticker)}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition active:scale-98"
              >
                {copiedId === asset.ticker ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400 stroke-[2.5]" />
                    <span className="text-emerald-400 font-bold">Copiado para a área de transferência!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-400" />
                    <span>Copiar Discriminação para o I.R.</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: Rendimentos Isentos */}
      {activeTab === 'ir_rendimentos' && (
        <div className="space-y-4">
          <div className="bg-sky-500/10 border border-sky-500/20 rounded-2xl p-3.5 text-xs text-sky-200">
            <p className="leading-relaxed">
              <strong className="text-sky-300">Rendimentos Isentos e Não Tributáveis (Tipo 26 - FIIs)</strong>.
              Informe os totais recebidos em 2026 para cada FII na sua declaração.
            </p>
          </div>

          <div className="bg-slate-900/90 text-slate-100 border border-slate-800/90 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3">
            <div className="space-y-2.5">
              {irRendimentosData.map(item => (
                <div
                  key={item.ticker}
                  className="p-3 bg-slate-950/60 rounded-xl flex justify-between items-center border border-slate-800"
                >
                  <div>
                    <h4 className="font-bold text-slate-100 text-sm">{item.ticker}</h4>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">CNPJ: {item.cnpj}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-semibold text-slate-400 block">Total 2026</span>
                    <span className="text-sm font-black text-emerald-400">
                      {getFormattedCurrency(item.totalRendimentos)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                const report = irRendimentosData
                  .map(d => `${d.ticker} (${d.cnpj}): ${getFormattedCurrency(d.totalRendimentos)}`)
                  .join('\n');
                copyToClipboard(report, 'all_rendimentos');
              }}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-500/20 active:scale-98"
            >
              {copiedId === 'all_rendimentos' ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Informe Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 stroke-[2.5]" />
                  <span>Copiar Todos os Rendimentos em Texto</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: Importar Notas de Corretagem */}
      {activeTab === 'importar_notas' && (
        <div className="space-y-5">
          {/* Quick Import Card */}
          <div className="bg-slate-900/90 text-slate-100 border border-slate-800/90 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-400" />
                Lançar Nota Individual
              </h3>
              <button
                onClick={() => setShowBatchModal(true)}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold underline flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Colar em Lote
              </button>
            </div>

            <form onSubmit={handleAddSingleNote} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Operação
                  </label>
                  <select
                    value={operacao}
                    onChange={e => setOperacao(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-800 rounded-xl text-xs font-semibold bg-slate-950/80 text-slate-100 focus:outline-none focus:border-emerald-500/50"
                  >
                    <option value="COMPRA">COMPRA</option>
                    <option value="VENDA">VENDA</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Ticker FII
                  </label>
                  <input
                    type="text"
                    value={ticker}
                    onChange={e => setTicker(e.target.value.toUpperCase())}
                    className="w-full p-2.5 border border-slate-800 rounded-xl text-xs font-bold uppercase bg-slate-950/80 text-slate-100 focus:outline-none focus:border-emerald-500/50"
                    placeholder="Ex: GARE11"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Quantidade
                  </label>
                  <input
                    type="number"
                    value={quantidade}
                    onChange={e => setQuantidade(parseInt(e.target.value) || 0)}
                    className="w-full p-2.5 border border-slate-800 rounded-xl text-xs font-semibold bg-slate-950/80 text-slate-100 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Preço Unitário (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={precoUnitario}
                    onChange={e => setPrecoUnitario(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 border border-slate-800 rounded-xl text-xs font-semibold bg-slate-950/80 text-slate-100 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Corretora
                  </label>
                  <input
                    type="text"
                    value={corretora}
                    onChange={e => setCorretora(e.target.value)}
                    className="w-full p-2.5 border border-slate-800 rounded-xl text-xs font-medium bg-slate-950/80 text-slate-100 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Data da Operação
                  </label>
                  <input
                    type="date"
                    value={dataNota}
                    onChange={e => setDataNota(e.target.value)}
                    className="w-full p-2.5 border border-slate-800 rounded-xl text-xs font-medium bg-slate-950/80 text-slate-100 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3 rounded-xl text-xs transition shadow-md shadow-emerald-500/20 active:scale-98"
              >
                Importar e Atualizar Preço Médio
              </button>
            </form>
          </div>

          {/* List of Imported Notes */}
          <div className="bg-slate-900/90 text-slate-100 border border-slate-800/90 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3">
            <h3 className="font-bold text-slate-100 text-sm">Histórico de Notas Importadas</h3>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {notes.map(note => (
                <div
                  key={note.id}
                  className="p-3 bg-slate-950/60 rounded-xl text-xs flex justify-between items-center border border-slate-800"
                >
                  <div>
                    <div className="flex items-center gap-2 font-bold">
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-extrabold ${
                          note.operacao === 'COMPRA'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-red-500/20 text-red-300 border border-red-500/30'
                        }`}
                      >
                        {note.operacao}
                      </span>
                      <span className="text-slate-100">{note.ticker}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {note.quantidade} cotas @ R$ {note.precoUnitario.toFixed(2)} • {note.data}
                    </p>
                  </div>
                  <span className="font-bold text-slate-200">
                    {getFormattedCurrency(note.total)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Batch Import Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl p-6 w-full max-w-sm shadow-2xl space-y-3 animate-in fade-in zoom-in duration-150">
            <h3 className="font-bold text-lg text-white">Importar Notas em Lote</h3>
            <p className="text-xs text-slate-400">
              Cole abaixo uma linha por operação no formato:
              <br />
              <code className="bg-slate-950/80 border border-slate-800 px-2 py-1 rounded text-[10px] font-mono block mt-1.5 text-emerald-300">
                COMPRA GARE11 100 8.95 XP 2026-08-01
              </code>
            </p>
            <textarea
              rows={5}
              value={pasteText}
              onChange={e => setPasteText(e.target.value)}
              className="w-full p-3 border border-slate-800 rounded-xl bg-slate-950/80 text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500/50"
              placeholder="COMPRA GARE11 100 8.95 XP 2026-08-01&#10;COMPRA SNAG11 500 9.90 XP 2026-08-05"
            />
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowBatchModal(false)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleParseBatchText}
                className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-black text-xs transition shadow-md shadow-emerald-500/20"
              >
                Processar e Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
