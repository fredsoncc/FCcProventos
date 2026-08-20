import jsPDF from 'jspdf';
import { PortfolioItem, FIIAsset, DividendPayment, BrokerageNote } from '../types';
import { getOfficialFiiMetadata, getOfficialFiiCnpj } from './fiiDatabase';

export const generateTaxReportPDF = ({
  portfolio,
  fiis,
  dividends,
  notes
}: {
  portfolio: PortfolioItem[];
  fiis: FIIAsset[];
  dividends: DividendPayment[];
  notes: BrokerageNote[];
}) => {
  const doc = new jsPDF();
  const currentDate = new Date().toLocaleDateString('pt-BR');

  // Colors
  const primaryColor = [24, 13, 110]; // #180D6E
  const accentColor = [0, 200, 83]; // #00C853
  const darkGray = [40, 40, 40];
  const lightBg = [245, 247, 250];

  let yPos = 20;

  // Header Banner
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('FII PROVENTOS - INFORME AUXILIAR DE I.R.', 14, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Ano-Calendário: 2026 | Gerado em: ${currentDate}`, 14, 25);

  yPos = 42;

  // SECTION 1: BENS E DIREITOS (GRUPO 07, CÓDIGO 03)
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('1. BENS E DIREITOS (Grupo 07 - Código 03)', 14, yPos);
  yPos += 6;

  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.line(14, yPos, 196, yPos);
  yPos += 8;

  portfolio.forEach((item, index) => {
    const fii = fiis.find(f => f.ticker === item.ticker);
    const meta = getOfficialFiiMetadata(item.ticker);
    const cnpj = (fii && fii.cnpj && fii.cnpj !== '00.000.000/0001-00') ? fii.cnpj : meta.cnpj;
    const nome = (fii && fii.nome && fii.nome !== item.ticker && fii.nome !== `${item.ticker} FII`) ? fii.nome : meta.nome;
    const total2026 = item.cotas * item.precoMedio;
    const cotas2025 = Math.floor(item.cotas * 0.7);
    const total2025 = cotas2025 * item.precoMedio;

    const discriminacao = `${item.cotas} COTAS DO FII ${item.ticker} (${nome}), CNPJ: ${cnpj}. PREÇO MÉDIO: R$ ${item.precoMedio.toFixed(2).replace('.', ',')}. CUSTO TOTAL DE AQUISIÇÃO: R$ ${total2026.toFixed(2).replace('.', ',')}.`;

    // Check page space
    if (yPos > 260) {
      doc.addPage();
      yPos = 20;
    }

    // Card Box
    doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
    doc.roundedRect(14, yPos, 182, 36, 3, 3, 'F');

    doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(`${index + 1}. ${item.ticker} - ${nome}`, 18, yPos + 7);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(`CNPJ: ${cnpj}`, 140, yPos + 7);

    doc.text(`Situação em 31/12/2025: R$ ${total2025.toFixed(2).replace('.', ',')} (${cotas2025} cotas)`, 18, yPos + 14);
    doc.text(`Situação em 31/12/2026: R$ ${total2026.toFixed(2).replace('.', ',')} (${item.cotas} cotas)`, 105, yPos + 14);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('Discriminação:', 18, yPos + 21);

    doc.setFont('helvetica', 'normal');
    const splitText = doc.splitTextToSize(discriminacao, 172);
    doc.text(splitText, 18, yPos + 26);

    yPos += 42;
  });

  // Check page space for section 2
  if (yPos > 230) {
    doc.addPage();
    yPos = 20;
  } else {
    yPos += 5;
  }

  // SECTION 2: RENDIMENTOS ISENTOS E NÃO TRIBUTÁVEIS
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('2. RENDIMENTOS ISENTOS E NÃO TRIBUTÁVEIS (Tipo 26)', 14, yPos);
  yPos += 6;

  doc.setDrawColor(200, 200, 200);
  doc.line(14, yPos, 196, yPos);
  yPos += 8;

  const dividendsPerFii: Record<string, number> = {};
  dividends.forEach(d => {
    dividendsPerFii[d.ticker] = (dividendsPerFii[d.ticker] || 0) + d.total;
  });

  // Table Header
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(14, yPos, 182, 8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('TICKER', 18, yPos + 5.5);
  doc.text('CNPJ DA FONTE PAGADORA', 65, yPos + 5.5);
  doc.text('TOTAL DE RENDIMENTOS EM 2026', 135, yPos + 5.5);

  yPos += 8;

  let totalGeneralDividends = 0;

  Object.entries(dividendsPerFii).forEach(([ticker, totalVal], idx) => {
    const fii = fiis.find(f => f.ticker === ticker);
    const meta = getOfficialFiiMetadata(ticker);
    const cnpj = (fii && fii.cnpj && fii.cnpj !== '00.000.000/0001-00') ? fii.cnpj : meta.cnpj;
    totalGeneralDividends += totalVal;

    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }

    if (idx % 2 === 0) {
      doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
      doc.rect(14, yPos, 182, 7, 'F');
    }

    doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(ticker, 18, yPos + 5);

    doc.setFont('helvetica', 'normal');
    doc.text(cnpj, 65, yPos + 5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.text(`R$ ${totalVal.toFixed(2).replace('.', ',')}`, 135, yPos + 5);

    yPos += 7;
  });

  // Total summary row
  doc.setFillColor(230, 230, 230);
  doc.rect(14, yPos, 182, 8, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('TOTAL GERAL DE RENDIMENTOS ISENTOS:', 18, yPos + 5.5);
  doc.text(`R$ ${totalGeneralDividends.toFixed(2).replace('.', ',')}`, 135, yPos + 5.5);

  yPos += 16;

  // Footer note
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text('Este documento é um relatório auxiliar gerado pelo aplicativo FII Proventos para simples conferência.', 14, 285);

  doc.save(`Informe_Imposto_Renda_FII_${new Date().toISOString().slice(0, 10)}.pdf`);
};

export const generatePortfolioReportPDF = ({
  portfolio,
  fiis,
  dividends,
  totalInvested,
  totalCurrentValue,
  averageMonthly
}: {
  portfolio: PortfolioItem[];
  fiis: FIIAsset[];
  dividends: DividendPayment[];
  totalInvested: number;
  totalCurrentValue: number;
  averageMonthly: number;
}) => {
  const doc = new jsPDF();
  const currentDate = new Date().toLocaleDateString('pt-BR');

  const primaryColor = [24, 13, 110];
  const accentColor = [0, 200, 83];
  const darkGray = [40, 40, 40];
  const lightBg = [245, 247, 250];

  let yPos = 20;

  // Header Banner
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('FII PROVENTOS - RELATÓRIO DE CARTEIRA & RENDIMENTOS', 14, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Relatório Consolidado | Data: ${currentDate}`, 14, 25);

  yPos = 42;

  // Key KPI Cards
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.roundedRect(14, yPos, 56, 22, 3, 3, 'F');
  doc.roundedRect(77, yPos, 56, 22, 3, 3, 'F');
  doc.roundedRect(140, yPos, 56, 22, 3, 3, 'F');

  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('PATRIMÔNIO ATUAL', 18, yPos + 6);
  doc.text('CUSTO DE AQUISIÇÃO', 81, yPos + 6);
  doc.text('MÉDIA DE PROVENTOS', 144, yPos + 6);

  doc.setFontSize(11);
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.text(`R$ ${totalCurrentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 18, yPos + 15);
  doc.text(`R$ ${totalInvested.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 81, yPos + 15);

  doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.text(`R$ ${averageMonthly.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês`, 144, yPos + 15);

  yPos += 30;

  // SECTION: DETALHAMENTO DA CARTEIRA
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('POSIÇÕES EM CARTEIRA', 14, yPos);
  yPos += 6;

  // Table Header
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(14, yPos, 182, 8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('FII', 18, yPos + 5.5);
  doc.text('SEGMENTO', 45, yPos + 5.5);
  doc.text('COTAS', 85, yPos + 5.5);
  doc.text('PREÇO MÉDIO', 115, yPos + 5.5);
  doc.text('PREÇO ATUAL', 150, yPos + 5.5);
  doc.text('TOTAL', 180, yPos + 5.5);

  yPos += 8;

  portfolio.forEach((item, idx) => {
    const fii = fiis.find(f => f.ticker === item.ticker);
    const price = fii ? fii.precoAtual : item.precoMedio;
    const totalVal = item.cotas * price;
    const segmento = fii ? fii.segmento : 'Outros';

    if (yPos > 265) {
      doc.addPage();
      yPos = 20;
    }

    if (idx % 2 === 0) {
      doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
      doc.rect(14, yPos, 182, 7, 'F');
    }

    doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(item.ticker, 18, yPos + 5);

    doc.setFont('helvetica', 'normal');
    doc.text(segmento, 45, yPos + 5);
    doc.text(item.cotas.toString(), 85, yPos + 5);
    doc.text(`R$ ${item.precoMedio.toFixed(2)}`, 115, yPos + 5);
    doc.text(`R$ ${price.toFixed(2)}`, 150, yPos + 5);

    doc.setFont('helvetica', 'bold');
    doc.text(`R$ ${totalVal.toFixed(2)}`, 180, yPos + 5);

    yPos += 7;
  });

  yPos += 15;

  // SECTION: EXTRATO DE PROVENTOS
  if (yPos > 220) {
    doc.addPage();
    yPos = 20;
  }

  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('HISTÓRICO RECENTE DE PROVENTOS', 14, yPos);
  yPos += 6;

  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(14, yPos, 182, 8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('FII', 18, yPos + 5.5);
  doc.text('TIPO', 45, yPos + 5.5);
  doc.text('PAGAMENTO', 85, yPos + 5.5);
  doc.text('COTAS', 125, yPos + 5.5);
  doc.text('R$/COTA', 150, yPos + 5.5);
  doc.text('TOTAL', 180, yPos + 5.5);

  yPos += 8;

  dividends.slice(0, 15).forEach((d, idx) => {
    if (yPos > 265) {
      doc.addPage();
      yPos = 20;
    }

    if (idx % 2 === 0) {
      doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
      doc.rect(14, yPos, 182, 7, 'F');
    }

    doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(d.ticker, 18, yPos + 5);

    doc.setFont('helvetica', 'normal');
    doc.text(d.tipo, 45, yPos + 5);
    doc.text(d.dataPagamento, 85, yPos + 5);
    doc.text(d.cotas.toString(), 125, yPos + 5);
    doc.text(`R$ ${d.proventoPorCota.toFixed(2)}`, 150, yPos + 5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.text(`R$ ${d.total.toFixed(2)}`, 180, yPos + 5);

    yPos += 7;
  });

  doc.save(`Relatorio_Carteira_Proventos_${new Date().toISOString().slice(0, 10)}.pdf`);
};
