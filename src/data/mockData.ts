import { FIIAsset, PortfolioItem, Portfolio, DividendPayment, BrokerageNote, AppSettings } from '../types';

export const INITIAL_SETTINGS: AppSettings = {
  modoPrivacidade: false,
  usarPrecoMedio: true,
  visualizacaoRendimentos: 'detalhado',
  emailExport: 'usuario@investidor.com.br',
  consultarFundosNetPrioritario: true,
  usarPrevisao: false,
  bloqueioSegurancaAtivo: false,
  tipoSeguranca: 'ambos',
  pinCode: '',
  tempoBloqueioAuto: 'imediato'
};

export const INITIAL_FIIS: FIIAsset[] = [
  {
    ticker: 'APTO11',
    nome: 'FII Navi Residencial',
    cnpj: '35.618.324/0001-92',
    segmento: 'Residencial',
    administrador: 'BRL Trust DTVM',
    precoAtual: 8.05,
    ultimoProvento: 0.09,
    dy12m: 13.09
  },
  {
    ticker: 'BTAL11',
    nome: 'BTG Pactual Agro Logística',
    cnpj: '38.077.301/0001-35',
    segmento: 'Agronegócio',
    administrador: 'BTG Pactual',
    precoAtual: 72.40,
    ultimoProvento: 0.83,
    dy12m: 12.5
  },
  {
    ticker: 'BTLG11',
    nome: 'BTG Pactual Logística',
    cnpj: '24.161.421/0001-08',
    segmento: 'Logística',
    administrador: 'BTG Pactual',
    precoAtual: 101.50,
    ultimoProvento: 0.78,
    dy12m: 9.2
  },
  {
    ticker: 'COIN11',
    nome: 'Coin Fundo de Investimento Imobiliário',
    cnpj: '42.119.824/0001-10',
    segmento: 'Papel',
    administrador: 'BRL Trust',
    precoAtual: 8.90,
    ultimoProvento: 0.86,
    dy12m: 13.2
  },
  {
    ticker: 'CPTS11',
    nome: 'Capitânia Securities II FII',
    cnpj: '18.979.895/0001-13',
    segmento: 'Papel',
    administrador: 'BTG Pactual',
    precoAtual: 8.20,
    ultimoProvento: 0.08,
    dy12m: 11.8
  },
  {
    ticker: 'EQIR11',
    nome: 'EQI Recebíveis Imobiliários',
    cnpj: '41.002.391/0001-80',
    segmento: 'Papel',
    administrador: 'BTG Pactual',
    precoAtual: 8.45,
    ultimoProvento: 0.10,
    dy12m: 14.1
  },
  {
    ticker: 'GARE11',
    nome: 'Guardian Real Estate',
    cnpj: '38.411.025/0001-08',
    segmento: 'Híbrido',
    administrador: 'BRL Trust',
    precoAtual: 8.95,
    ultimoProvento: 0.083,
    dy12m: 11.5
  },
  {
    ticker: 'HGLG11',
    nome: 'CSHG Logística FII',
    cnpj: '11.728.688/0001-47',
    segmento: 'Logística',
    administrador: 'Credit Suisse',
    precoAtual: 161.20,
    ultimoProvento: 1.10,
    dy12m: 8.5
  },
  {
    ticker: 'HGRU11',
    nome: 'CSHG Renda Urbana FII',
    cnpj: '29.641.226/0001-53',
    segmento: 'Renda Urbana',
    administrador: 'Credit Suisse',
    precoAtual: 124.80,
    ultimoProvento: 0.90,
    dy12m: 9.1
  },
  {
    ticker: 'JURO11',
    nome: 'Sparta Infra FI-Infra',
    cnpj: '43.209.112/0001-04',
    segmento: 'Infraestrutura',
    administrador: 'BTG Pactual',
    precoAtual: 101.20,
    ultimoProvento: 1.15,
    dy12m: 13.0
  },
  {
    ticker: 'KNCR11',
    nome: 'Kinea Rendimentos Imobiliários',
    cnpj: '16.706.958/0001-32',
    segmento: 'Papel',
    administrador: 'Intrag DTVM',
    precoAtual: 104.30,
    ultimoProvento: 1.12,
    dy12m: 12.8
  },
  {
    ticker: 'KNRI11',
    nome: 'Kinea Renda Imobiliária',
    cnpj: '12.005.956/0001-65',
    segmento: 'Híbrido',
    administrador: 'Intrag DTVM',
    precoAtual: 142.30,
    ultimoProvento: 1.00,
    dy12m: 8.8
  },
  {
    ticker: 'KNSC11',
    nome: 'Kinea Securities',
    cnpj: '35.864.448/0001-00',
    segmento: 'Papel',
    administrador: 'Intrag DTVM',
    precoAtual: 8.90,
    ultimoProvento: 0.09,
    dy12m: 12.1
  },
  {
    ticker: 'MXRF11',
    nome: 'Maxi Renda FII',
    cnpj: '09.732.165/0001-25',
    segmento: 'Papel',
    administrador: 'BTG Pactual',
    precoAtual: 10.15,
    ultimoProvento: 0.10,
    dy12m: 12.1
  },
  {
    ticker: 'PVBI11',
    nome: 'VBI Prime Properties',
    cnpj: '35.652.146/0001-54',
    segmento: 'Lajes Corporativas',
    administrador: 'BTG Pactual',
    precoAtual: 89.50,
    ultimoProvento: 0.65,
    dy12m: 9.2
  },
  {
    ticker: 'SNAG11',
    nome: 'Suno Agro Fiagro',
    cnpj: '44.382.109/0001-60',
    segmento: 'Fiagro',
    administrador: 'Vortx',
    precoAtual: 10.05,
    ultimoProvento: 0.12,
    dy12m: 13.4
  },
  {
    ticker: 'SNCI11',
    nome: 'Suno Recebíveis Imobiliários',
    cnpj: '41.839.201/0001-90',
    segmento: 'Papel',
    administrador: 'Vortx',
    precoAtual: 92.30,
    ultimoProvento: 1.00,
    dy12m: 12.8
  },
  {
    ticker: 'SNEL11',
    nome: 'Suno Energias Limpas',
    cnpj: '48.912.001/0001-11',
    segmento: 'Energia',
    administrador: 'Vortx',
    precoAtual: 9.10,
    ultimoProvento: 0.10,
    dy12m: 11.9
  },
  {
    ticker: 'SPTW11',
    nome: 'SP Downtown FII',
    cnpj: '17.301.884/0001-08',
    segmento: 'Lajes Corporativas',
    administrador: 'Genial Investimentos',
    precoAtual: 42.10,
    ultimoProvento: 0.45,
    dy12m: 12.2
  },
  {
    ticker: 'TGAR11',
    nome: 'TG Ativo Real FII',
    cnpj: '26.241.688/0001-30',
    segmento: 'Desenvolvimento',
    administrador: 'Vortx',
    precoAtual: 43.00,
    ultimoProvento: 0.72,
    dy12m: 19.5
  },
  {
    ticker: 'TRXF11',
    nome: 'TRX Real Estate',
    cnpj: '32.784.498/0001-22',
    segmento: 'Híbrido',
    administrador: 'BRL Trust',
    precoAtual: 104.20,
    ultimoProvento: 0.93,
    dy12m: 10.9
  },
  {
    ticker: 'VGHF11',
    nome: 'Valora Hedge Fund',
    cnpj: '37.112.590/0001-44',
    segmento: 'Híbrido',
    administrador: 'Vortx',
    precoAtual: 8.85,
    ultimoProvento: 0.10,
    dy12m: 13.1
  },
  {
    ticker: 'VGIA11',
    nome: 'Valora FIAGRO',
    cnpj: '41.654.545/0001-07',
    segmento: 'Fiagro',
    administrador: 'Vortx',
    precoAtual: 8.90,
    ultimoProvento: 0.11,
    dy12m: 14.8
  },
  {
    ticker: 'VGIR11',
    nome: 'Valora RE III FII',
    cnpj: '34.208.572/0001-90',
    segmento: 'Papel',
    administrador: 'BTG Pactual',
    precoAtual: 9.70,
    ultimoProvento: 0.13,
    dy12m: 13.5
  },
  {
    ticker: 'VINO11',
    nome: 'Vinci Offices FII',
    cnpj: '32.540.354/0001-52',
    segmento: 'Lajes Corporativas',
    administrador: 'BRL Trust',
    precoAtual: 6.85,
    ultimoProvento: 0.04,
    dy12m: 8.5
  },
  {
    ticker: 'VISC11',
    nome: 'Vinci Shopping Centers',
    cnpj: '20.672.688/0001-49',
    segmento: 'Shoppings',
    administrador: 'BRL Trust',
    precoAtual: 118.40,
    ultimoProvento: 1.00,
    dy12m: 9.5
  },
  {
    ticker: 'XPLG11',
    nome: 'XP Log FII',
    cnpj: '26.502.794/0001-85',
    segmento: 'Logística',
    administrador: 'Vortx',
    precoAtual: 95.10,
    ultimoProvento: 0.78,
    dy12m: 9.8
  },
  {
    ticker: 'XPML11',
    nome: 'XP Malls FII',
    cnpj: '28.757.546/0001-00',
    segmento: 'Shoppings',
    administrador: 'BTG Pactual',
    precoAtual: 110.20,
    ultimoProvento: 0.92,
    dy12m: 9.4
  }
];

export const INITIAL_PORTFOLIO: PortfolioItem[] = [
  { ticker: 'APTO11', cotas: 100, precoMedio: 9.60 },
  { ticker: 'BTAL11', cotas: 10, precoMedio: 70.00 },
  { ticker: 'COIN11', cotas: 100, precoMedio: 8.50 },
  { ticker: 'EQIR11', cotas: 300, precoMedio: 8.20 },
  { ticker: 'GARE11', cotas: 460, precoMedio: 8.80 },
  { ticker: 'JURO11', cotas: 0, precoMedio: 0.00 },
  { ticker: 'MXRF11', cotas: 100, precoMedio: 10.00 },
  { ticker: 'SNAG11', cotas: 1600, precoMedio: 9.90 },
  { ticker: 'SNCI11', cotas: 15, precoMedio: 90.00 },
  { ticker: 'SNEL11', cotas: 200, precoMedio: 8.90 },
  { ticker: 'SPTW11', cotas: 50, precoMedio: 41.00 },
  { ticker: 'TGAR11', cotas: 20, precoMedio: 45.00 },
  { ticker: 'VGHF11', cotas: 600, precoMedio: 8.70 }
];

export const INITIAL_PORTFOLIOS: Portfolio[] = [
  {
    id: 'carteira-principal',
    nome: 'Carteira Principal',
    descricao: 'Portfólio principal focado em dividendos mensais e renda passiva recorrente',
    cor: '#10B981', // Emerald
    icone: 'wallet',
    objetivoRendaMensal: 3000,
    items: INITIAL_PORTFOLIO,
    createdAt: '2025-01-10',
    isDefault: true
  },
  {
    id: 'carteira-fiagros',
    nome: 'Carteira Fiagros & Agro',
    descricao: 'Foco em agronegócio e crédito de cadeias produtivas rurais com alto Dividend Yield',
    cor: '#F59E0B', // Amber
    icone: 'sprout',
    objetivoRendaMensal: 1500,
    items: [
      { ticker: 'SNAG11', cotas: 1600, precoMedio: 9.90 },
      { ticker: 'VGIA11', cotas: 800, precoMedio: 8.90 },
      { ticker: 'BTAL11', cotas: 20, precoMedio: 70.00 }
    ],
    createdAt: '2025-03-15'
  },
  {
    id: 'carteira-tijolo',
    nome: 'Carteira Tijolo & Logística',
    descricao: 'Imóveis físicos de alta qualidade, shoppings e galpões logísticos classe A',
    cor: '#3B82F6', // Blue
    icone: 'building',
    objetivoRendaMensal: 2500,
    items: [
      { ticker: 'BTLG11', cotas: 50, precoMedio: 101.50 },
      { ticker: 'VISC11', cotas: 40, precoMedio: 118.40 },
      { ticker: 'XPML11', cotas: 45, precoMedio: 110.20 },
      { ticker: 'TRXF11', cotas: 60, precoMedio: 102.00 }
    ],
    createdAt: '2025-05-20'
  }
];

export const INITIAL_DIVIDENDS: DividendPayment[] = [
  // Agosto de 2026 (matching screenshot R$ 243,99 total)
  {
    id: 'div-2026-08-coin11',
    ticker: 'COIN11',
    monthYear: '2026-08',
    cotas: 100,
    proventoPorCota: 0.8571,
    total: 85.71,
    dataPagamento: '10 de Agosto',
    tipo: 'Provento',
    dataBase: '21 de Julho',
    status: 'RECEBIDO',
    fonte: 'FUNDOS_NET'
  },
  {
    id: 'div-2026-08-gare11',
    ticker: 'GARE11',
    monthYear: '2026-08',
    cotas: 460,
    proventoPorCota: 0.083,
    total: 38.18,
    dataPagamento: '7 de Agosto',
    tipo: 'Provento',
    dataBase: '31 de Julho',
    status: 'RECEBIDO',
    fonte: 'FUNDOS_NET'
  },
  {
    id: 'div-2026-08-sptw11',
    ticker: 'SPTW11',
    monthYear: '2026-08',
    cotas: 50,
    proventoPorCota: 0.45,
    total: 22.50,
    dataPagamento: '7 de Agosto',
    tipo: 'Provento',
    dataBase: '31 de Julho',
    status: 'RECEBIDO',
    fonte: 'FUNDOS_NET'
  },
  {
    id: 'div-2026-08-vghf11',
    ticker: 'VGHF11',
    monthYear: '2026-08',
    cotas: 600,
    proventoPorCota: 0.10,
    total: 60.00,
    dataPagamento: '7 de Agosto',
    tipo: 'Provento',
    dataBase: '31 de Julho',
    status: 'RECEBIDO',
    fonte: 'FUNDOS_NET'
  },
  {
    id: 'div-2026-08-mxrf11',
    ticker: 'MXRF11',
    monthYear: '2026-08',
    cotas: 100,
    proventoPorCota: 0.10,
    total: 10.00,
    dataPagamento: '14 de Agosto',
    tipo: 'Provento',
    dataBase: '31 de Julho',
    status: 'RECEBIDO',
    fonte: 'FUNDOS_NET'
  },
  {
    id: 'div-2026-08-snag11',
    ticker: 'SNAG11',
    monthYear: '2026-08',
    cotas: 1600,
    proventoPorCota: 0.12,
    total: 192.00,
    dataPagamento: '25 de Agosto',
    tipo: 'Provento',
    dataBase: '15 de Agosto',
    status: 'A RECEBER'
  },
  {
    id: 'div-2026-08-snel11',
    ticker: 'SNEL11',
    monthYear: '2026-08',
    cotas: 1820,
    proventoPorCota: 0.10,
    total: 182.00,
    dataPagamento: '25 de Agosto',
    tipo: 'Provento',
    dataBase: '15 de Agosto',
    status: 'A RECEBER'
  },
  {
    id: 'div-2026-08-apto11',
    ticker: 'APTO11',
    monthYear: '2026-08',
    cotas: 100,
    proventoPorCota: 0.09,
    total: 9.00,
    dataPagamento: '20 de Agosto',
    tipo: 'Provento',
    dataBase: '31 de Julho',
    status: 'RECEBIDO',
    fonte: 'FUNDOS_NET'
  },
  {
    id: 'div-2026-08-tgar11',
    ticker: 'TGAR11',
    monthYear: '2026-08',
    cotas: 20,
    proventoPorCota: 0.72,
    total: 14.40,
    dataPagamento: '14 de Agosto',
    tipo: 'Provento',
    dataBase: '31 de Julho',
    status: 'RECEBIDO'
  },
  {
    id: 'div-2026-08-snci11',
    ticker: 'SNCI11',
    monthYear: '2026-08',
    cotas: 15,
    proventoPorCota: 1.00,
    total: 15.00,
    dataPagamento: '25 de Agosto',
    tipo: 'Provento',
    dataBase: '15 de Agosto',
    status: 'A RECEBER'
  },
  {
    id: 'div-2026-08-btal11',
    ticker: 'BTAL11',
    monthYear: '2026-08',
    cotas: 10,
    proventoPorCota: 0.83,
    total: 8.30,
    dataPagamento: '26 de Agosto',
    tipo: 'Provento',
    dataBase: '19 de Agosto',
    status: 'A RECEBER'
  },
  {
    id: 'div-2026-08-eqir11',
    ticker: 'EQIR11',
    monthYear: '2026-08',
    cotas: 300,
    proventoPorCota: 0.10,
    total: 30.00,
    dataPagamento: '7 de Agosto',
    tipo: 'Provento',
    dataBase: '31 de Julho',
    status: 'RECEBIDO'
  },

  // Julho de 2026
  {
    id: 'div-2026-07-coin11',
    ticker: 'COIN11',
    monthYear: '2026-07',
    cotas: 100,
    proventoPorCota: 0.85,
    total: 85.00,
    dataPagamento: '10 de Julho',
    tipo: 'Provento',
    dataBase: '21 de Junho',
    status: 'RECEBIDO'
  },
  {
    id: 'div-2026-07-vghf11',
    ticker: 'VGHF11',
    monthYear: '2026-07',
    cotas: 600,
    proventoPorCota: 0.09,
    total: 54.00,
    dataPagamento: '14 de Julho',
    tipo: 'Provento',
    dataBase: '30 de Junho',
    status: 'RECEBIDO'
  },
  {
    id: 'div-2026-07-snag11',
    ticker: 'SNAG11',
    monthYear: '2026-07',
    cotas: 1600,
    proventoPorCota: 0.11,
    total: 176.00,
    dataPagamento: '25 de Julho',
    tipo: 'Provento',
    dataBase: '15 de Julho',
    status: 'RECEBIDO'
  },
  {
    id: 'div-2026-07-gare11',
    ticker: 'GARE11',
    monthYear: '2026-07',
    cotas: 460,
    proventoPorCota: 0.083,
    total: 38.18,
    dataPagamento: '12 de Julho',
    tipo: 'Provento',
    dataBase: '30 de Junho',
    status: 'RECEBIDO'
  },
  {
    id: 'div-2026-07-tgar11',
    ticker: 'TGAR11',
    monthYear: '2026-07',
    cotas: 20,
    proventoPorCota: 0.74,
    total: 14.80,
    dataPagamento: '15 de Julho',
    tipo: 'Provento',
    dataBase: '30 de Junho',
    status: 'RECEBIDO'
  },

  // Junho 2026
  {
    id: 'div-2026-06-coin11',
    ticker: 'COIN11',
    monthYear: '2026-06',
    cotas: 100,
    proventoPorCota: 0.84,
    total: 84.00,
    dataPagamento: '10 de Junho',
    tipo: 'Provento',
    dataBase: '21 de Maio',
    status: 'RECEBIDO'
  },
  {
    id: 'div-2026-06-gare11',
    ticker: 'GARE11',
    monthYear: '2026-06',
    cotas: 460,
    proventoPorCota: 0.083,
    total: 38.18,
    dataPagamento: '12 de Junho',
    tipo: 'Provento',
    dataBase: '31 de Maio',
    status: 'RECEBIDO'
  },
  {
    id: 'div-2026-06-snag11',
    ticker: 'SNAG11',
    monthYear: '2026-06',
    cotas: 1600,
    proventoPorCota: 0.0105,
    total: 16.80,
    dataPagamento: '25 de Junho',
    tipo: 'Provento',
    dataBase: '15 de Junho',
    status: 'RECEBIDO'
  },
  {
    id: 'div-2026-06-eqir11',
    ticker: 'EQIR11',
    monthYear: '2026-06',
    cotas: 300,
    proventoPorCota: 0.11,
    total: 33.00,
    dataPagamento: '15 de Junho',
    tipo: 'Provento',
    dataBase: '31 de Maio',
    status: 'RECEBIDO'
  },

  // Maio 2026
  {
    id: 'div-2026-05-coin11',
    ticker: 'COIN11',
    monthYear: '2026-05',
    cotas: 100,
    proventoPorCota: 0.82,
    total: 82.00,
    dataPagamento: '10 de Maio',
    tipo: 'Provento',
    dataBase: '21 de Abril',
    status: 'RECEBIDO'
  },
  {
    id: 'div-2026-05-vghf11',
    ticker: 'VGHF11',
    monthYear: '2026-05',
    cotas: 600,
    proventoPorCota: 0.095,
    total: 57.00,
    dataPagamento: '14 de Maio',
    tipo: 'Provento',
    dataBase: '30 de Abril',
    status: 'RECEBIDO'
  },

  // Abril 2026
  {
    id: 'div-2026-04-coin11',
    ticker: 'COIN11',
    monthYear: '2026-04',
    cotas: 100,
    proventoPorCota: 0.80,
    total: 80.00,
    dataPagamento: '10 de Abril',
    tipo: 'Provento',
    dataBase: '21 de Março',
    status: 'RECEBIDO'
  },
  {
    id: 'div-2026-04-gare11',
    ticker: 'GARE11',
    monthYear: '2026-04',
    cotas: 460,
    proventoPorCota: 0.082,
    total: 37.72,
    dataPagamento: '12 de Abril',
    tipo: 'Provento',
    dataBase: '31 de Março',
    status: 'RECEBIDO'
  },

  // Março 2026
  {
    id: 'div-2026-03-coin11',
    ticker: 'COIN11',
    monthYear: '2026-03',
    cotas: 100,
    proventoPorCota: 0.81,
    total: 81.00,
    dataPagamento: '10 de Março',
    tipo: 'Provento',
    dataBase: '21 de Fevereiro',
    status: 'RECEBIDO'
  },

  // Fevereiro 2026
  {
    id: 'div-2026-02-coin11',
    ticker: 'COIN11',
    monthYear: '2026-02',
    cotas: 100,
    proventoPorCota: 0.80,
    total: 80.00,
    dataPagamento: '10 de Fevereiro',
    tipo: 'Provento',
    dataBase: '21 de Janeiro',
    status: 'RECEBIDO'
  },

  // Janeiro 2026
  {
    id: 'div-2026-01-coin11',
    ticker: 'COIN11',
    monthYear: '2026-01',
    cotas: 100,
    proventoPorCota: 0.78,
    total: 78.00,
    dataPagamento: '10 de Janeiro',
    tipo: 'Provento',
    dataBase: '21 de Dezembro',
    status: 'RECEBIDO'
  }
];

export const INITIAL_BROKERAGE_NOTES: BrokerageNote[] = [
  {
    id: 'note-01',
    data: '2026-01-15',
    corretora: 'XP Investimentos',
    operacao: 'COMPRA',
    ticker: 'GARE11',
    quantidade: 100,
    precoUnitario: 8.85,
    taxas: 1.25,
    total: 886.25
  },
  {
    id: 'note-02',
    data: '2026-02-10',
    corretora: 'XP Investimentos',
    operacao: 'COMPRA',
    ticker: 'SNAG11',
    quantidade: 500,
    precoUnitario: 9.90,
    taxas: 2.50,
    total: 4952.50
  },
  {
    id: 'note-03',
    data: '2026-03-22',
    corretora: 'NuInvest / Nubank',
    operacao: 'COMPRA',
    ticker: 'COIN11',
    quantidade: 50,
    precoUnitario: 8.50,
    taxas: 0.00,
    total: 425.00
  },
  {
    id: 'note-04',
    data: '2026-05-18',
    corretora: 'BTG Pactual Corretora',
    operacao: 'COMPRA',
    ticker: 'VGHF11',
    quantidade: 200,
    precoUnitario: 8.70,
    taxas: 1.10,
    total: 1741.10
  }
];
