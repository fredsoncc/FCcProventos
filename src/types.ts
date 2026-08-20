export type TabType = 'proventos' | 'carteira' | 'estatisticas' | 'ir' | 'carteiras' | 'configuracoes';

export interface FIIAsset {
  ticker: string;
  nome: string;
  cnpj: string;
  segmento: string;
  administrador: string;
  precoAtual: number;
  ultimoProvento: number;
  dy12m: number;
}

export interface PortfolioItem {
  ticker: string;
  cotas: number;
  precoMedio: number;
}

export interface PortfolioSettings {
  usarPrevisao?: boolean; // independent yield estimation toggle for this portfolio
  modoPrivacidade?: boolean; // independent privacy mode toggle
  usarPrecoMedio?: boolean; // independent average price toggle
  bloqueioSegurancaAtivo?: boolean; // independent PIN/biometric security lock for this portfolio
  tipoSeguranca?: 'pin' | 'biometria' | 'ambos';
  pinCode?: string;
}

export interface Portfolio {
  id: string;
  nome: string;
  descricao?: string;
  cor: string; // hex color e.g. '#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EC4899', '#06B6D4'
  icone?: string; // 'wallet' | 'sprout' | 'building' | 'landmark' | 'shield' | 'target' | 'flame' | 'trending-up'
  objetivoRendaMensal?: number; // e.g. 3000
  items: PortfolioItem[];
  createdAt: string;
  isDefault?: boolean;
  settings?: PortfolioSettings;
}

export interface DividendPayment {
  id: string;
  ticker: string;
  monthYear: string; // "YYYY-MM" (e.g. "2026-08")
  cotas: number;
  proventoPorCota: number;
  total: number;
  dataPagamento: string; // e.g. "10 de Agosto" or "2026-08-10"
  tipo: string; // "Provento", "Rendimento", "JCP"
  dataBase: string; // e.g. "21 de Julho" or "2026-07-21"
  status: 'RECEBIDO' | 'A RECEBER';
  fonte?: 'FUNDOS_NET' | 'PREVISAO' | 'MANUAL';
  documentoOficialUrl?: string;
}

export interface BrokerageNote {
  id: string;
  portfolioId?: string; // target portfolio this note was executed in
  data: string; // "YYYY-MM-DD"
  corretora: string;
  operacao: 'COMPRA' | 'VENDA';
  ticker: string;
  quantidade: number;
  precoUnitario: number;
  taxas: number;
  total: number;
}

export interface AppSettings {
  modoPrivacidade: boolean;
  usarPrecoMedio: boolean;
  visualizacaoRendimentos: 'lista' | 'detalhado';
  emailExport: string;
  consultarFundosNetPrioritario: boolean;
  usarPrevisao: boolean;
  bloqueioSegurancaAtivo: boolean;
  tipoSeguranca: 'pin' | 'biometria' | 'ambos';
  pinCode?: string;
  tempoBloqueioAuto: 'imediato' | '1min' | '5min';
}

export interface IRAssetReport {
  ticker: string;
  nome: string;
  cnpj: string;
  segmento: string;
  cotasEm2025: number;
  valorEm2025: number;
  cotasEm2026: number;
  valorEm2026: number;
  precoMedio: number;
  rendimentosIsentos2026: number;
  descricaoBensEDireitos: string;
}
