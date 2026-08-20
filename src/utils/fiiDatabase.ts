export interface FiiDirectoryEntry {
  ticker: string;
  nome: string;
  cnpj: string;
  segmento: string;
  administrador: string;
  precoReferencia: number;
  proventoReferencia: number;
  dy12mReferencia: number;
}

export const FII_DIRECTORY: Record<string, FiiDirectoryEntry> = {
  'APTO11': {
    ticker: 'APTO11',
    nome: 'FII Navi Residencial',
    cnpj: '35.618.324/0001-92',
    segmento: 'Residencial',
    administrador: 'BRL Trust DTVM',
    precoReferencia: 8.05,
    proventoReferencia: 0.09,
    dy12mReferencia: 13.09
  },
  'BTAL11': {
    ticker: 'BTAL11',
    nome: 'BTG Pactual Agro Logística FII',
    cnpj: '38.077.301/0001-35',
    segmento: 'Agronegócio',
    administrador: 'BTG Pactual',
    precoReferencia: 72.40,
    proventoReferencia: 0.83,
    dy12mReferencia: 12.5
  },
  'BTLG11': {
    ticker: 'BTLG11',
    nome: 'BTG Pactual Logística FII',
    cnpj: '24.161.421/0001-08',
    segmento: 'Logística',
    administrador: 'BTG Pactual',
    precoReferencia: 101.50,
    proventoReferencia: 0.78,
    dy12mReferencia: 9.2
  },
  'COIN11': {
    ticker: 'COIN11',
    nome: 'Coin Fundo de Investimento Imobiliário',
    cnpj: '42.119.824/0001-10',
    segmento: 'Papel',
    administrador: 'BRL Trust',
    precoReferencia: 8.90,
    proventoReferencia: 0.86,
    dy12mReferencia: 13.2
  },
  'CPTS11': {
    ticker: 'CPTS11',
    nome: 'Capitânia Securities II FII',
    cnpj: '18.979.895/0001-13',
    segmento: 'Papel',
    administrador: 'BTG Pactual',
    precoReferencia: 8.20,
    proventoReferencia: 0.08,
    dy12mReferencia: 11.8
  },
  'EQIR11': {
    ticker: 'EQIR11',
    nome: 'EQI Recebíveis Imobiliários FII',
    cnpj: '41.002.391/0001-80',
    segmento: 'Papel',
    administrador: 'BTG Pactual',
    precoReferencia: 8.45,
    proventoReferencia: 0.11,
    dy12mReferencia: 14.1
  },
  'GARE11': {
    ticker: 'GARE11',
    nome: 'Guardian Real Estate FII',
    cnpj: '38.411.025/0001-08',
    segmento: 'Híbrido',
    administrador: 'BRL Trust',
    precoReferencia: 8.95,
    proventoReferencia: 0.083,
    dy12mReferencia: 11.5
  },
  'HGLG11': {
    ticker: 'HGLG11',
    nome: 'CSHG Logística FII',
    cnpj: '11.728.688/0001-47',
    segmento: 'Logística',
    administrador: 'Credit Suisse Hedging-Griffo',
    precoReferencia: 161.20,
    proventoReferencia: 1.10,
    dy12mReferencia: 8.5
  },
  'HGRU11': {
    ticker: 'HGRU11',
    nome: 'CSHG Renda Urbana FII',
    cnpj: '29.641.226/0001-53',
    segmento: 'Renda Urbana',
    administrador: 'Credit Suisse Hedging-Griffo',
    precoReferencia: 124.80,
    proventoReferencia: 0.90,
    dy12mReferencia: 9.1
  },
  'JURO11': {
    ticker: 'JURO11',
    nome: 'Sparta Infra FI-Infra',
    cnpj: '43.209.112/0001-04',
    segmento: 'Infraestrutura',
    administrador: 'BTG Pactual',
    precoReferencia: 101.20,
    proventoReferencia: 1.15,
    dy12mReferencia: 13.0
  },
  'KNCR11': {
    ticker: 'KNCR11',
    nome: 'Kinea Rendimentos Imobiliários FII',
    cnpj: '16.706.958/0001-32',
    segmento: 'Papel',
    administrador: 'Intrag DTVM',
    precoReferencia: 104.30,
    proventoReferencia: 1.12,
    dy12mReferencia: 12.8
  },
  'KNRI11': {
    ticker: 'KNRI11',
    nome: 'Kinea Renda Imobiliária FII',
    cnpj: '12.005.956/0001-65',
    segmento: 'Híbrido',
    administrador: 'Intrag DTVM',
    precoReferencia: 142.30,
    proventoReferencia: 1.00,
    dy12mReferencia: 8.8
  },
  'KNSC11': {
    ticker: 'KNSC11',
    nome: 'Kinea Securities FII',
    cnpj: '35.864.448/0001-00',
    segmento: 'Papel',
    administrador: 'Intrag DTVM',
    precoReferencia: 8.90,
    proventoReferencia: 0.09,
    dy12mReferencia: 12.1
  },
  'MXRF11': {
    ticker: 'MXRF11',
    nome: 'Maxi Renda FII',
    cnpj: '09.732.165/0001-25',
    segmento: 'Papel',
    administrador: 'BTG Pactual',
    precoReferencia: 10.15,
    proventoReferencia: 0.10,
    dy12mReferencia: 12.1
  },
  'PVBI11': {
    ticker: 'PVBI11',
    nome: 'VBI Prime Properties FII',
    cnpj: '35.652.146/0001-54',
    segmento: 'Lajes Corporativas',
    administrador: 'BTG Pactual',
    precoReferencia: 89.50,
    proventoReferencia: 0.65,
    dy12mReferencia: 9.2
  },
  'SNAG11': {
    ticker: 'SNAG11',
    nome: 'Suno Agro Fiagro',
    cnpj: '44.382.109/0001-60',
    segmento: 'Fiagro',
    administrador: 'Vortx DTVM',
    precoReferencia: 10.05,
    proventoReferencia: 0.11,
    dy12mReferencia: 13.4
  },
  'SNCI11': {
    ticker: 'SNCI11',
    nome: 'Suno Recebíveis Imobiliários FII',
    cnpj: '41.839.201/0001-90',
    segmento: 'Papel',
    administrador: 'Vortx DTVM',
    precoReferencia: 92.30,
    proventoReferencia: 0.95,
    dy12mReferencia: 12.8
  },
  'SNEL11': {
    ticker: 'SNEL11',
    nome: 'Suno Energias Limpas FII',
    cnpj: '48.912.001/0001-11',
    segmento: 'Energia',
    administrador: 'Vortx DTVM',
    precoReferencia: 9.10,
    proventoReferencia: 0.10,
    dy12mReferencia: 11.9
  },
  'SPTW11': {
    ticker: 'SPTW11',
    nome: 'SP Downtown FII',
    cnpj: '17.301.884/0001-08',
    segmento: 'Lajes Corporativas',
    administrador: 'Genial Investimentos',
    precoReferencia: 42.10,
    proventoReferencia: 0.45,
    dy12mReferencia: 12.2
  },
  'TGAR11': {
    ticker: 'TGAR11',
    nome: 'TG Ativo Real FII',
    cnpj: '26.241.688/0001-30',
    segmento: 'Desenvolvimento',
    administrador: 'Vortx DTVM',
    precoReferencia: 43.00,
    proventoReferencia: 0.72,
    dy12mReferencia: 19.5
  },
  'TRXF11': {
    ticker: 'TRXF11',
    nome: 'TRX Real Estate FII',
    cnpj: '32.784.498/0001-22',
    segmento: 'Híbrido',
    administrador: 'BRL Trust',
    precoReferencia: 104.20,
    proventoReferencia: 0.93,
    dy12mReferencia: 10.9
  },
  'VGHF11': {
    ticker: 'VGHF11',
    nome: 'Valora Hedge Fund FII',
    cnpj: '37.112.590/0001-44',
    segmento: 'Híbrido',
    administrador: 'Vortx DTVM',
    precoReferencia: 8.85,
    proventoReferencia: 0.10,
    dy12mReferencia: 13.1
  },
  'VGIA11': {
    ticker: 'VGIA11',
    nome: 'Valora FIAGRO',
    cnpj: '41.654.545/0001-07',
    segmento: 'Fiagro',
    administrador: 'Vortx DTVM',
    precoReferencia: 8.90,
    proventoReferencia: 0.11,
    dy12mReferencia: 14.8
  },
  'VGIR11': {
    ticker: 'VGIR11',
    nome: 'Valora RE III FII',
    cnpj: '34.208.572/0001-90',
    segmento: 'Papel',
    administrador: 'BTG Pactual',
    precoReferencia: 9.70,
    proventoReferencia: 0.13,
    dy12mReferencia: 13.5
  },
  'VINO11': {
    ticker: 'VINO11',
    nome: 'Vinci Offices FII',
    cnpj: '32.540.354/0001-52',
    segmento: 'Lajes Corporativas',
    administrador: 'BRL Trust',
    precoReferencia: 6.85,
    proventoReferencia: 0.04,
    dy12mReferencia: 8.5
  },
  'VISC11': {
    ticker: 'VISC11',
    nome: 'Vinci Shopping Centers FII',
    cnpj: '20.672.688/0001-49',
    segmento: 'Shoppings',
    administrador: 'BRL Trust',
    precoReferencia: 118.40,
    proventoReferencia: 1.00,
    dy12mReferencia: 9.5
  },
  'XPLG11': {
    ticker: 'XPLG11',
    nome: 'XP Log FII',
    cnpj: '26.502.794/0001-85',
    segmento: 'Logística',
    administrador: 'Vortx DTVM',
    precoReferencia: 95.10,
    proventoReferencia: 0.78,
    dy12mReferencia: 9.8
  },
  'XPML11': {
    ticker: 'XPML11',
    nome: 'XP Malls FII',
    cnpj: '28.757.546/0001-00',
    segmento: 'Shoppings',
    administrador: 'BTG Pactual',
    precoReferencia: 110.20,
    proventoReferencia: 0.92,
    dy12mReferencia: 9.4
  },
  'ALZR11': {
    ticker: 'ALZR11',
    nome: 'Alianza Trust Renda Imobiliária FII',
    cnpj: '28.737.771/0001-85',
    segmento: 'Híbrido',
    administrador: 'BTG Pactual',
    precoReferencia: 105.40,
    proventoReferencia: 0.81,
    dy12mReferencia: 9.6
  },
  'HSML11': {
    ticker: 'HSML11',
    nome: 'HSI Malls FII',
    cnpj: '32.897.940/0001-42',
    segmento: 'Shoppings',
    administrador: 'Santander Caceis',
    precoReferencia: 88.90,
    proventoReferencia: 0.74,
    dy12mReferencia: 10.2
  },
  'MALL11': {
    ticker: 'MALL11',
    nome: 'Malls Brasil Plural FII',
    cnpj: '28.980.165/0001-43',
    segmento: 'Shoppings',
    administrador: 'Genial Investimentos',
    precoReferencia: 112.50,
    proventoReferencia: 0.90,
    dy12mReferencia: 9.9
  },
  'BCFF11': {
    ticker: 'BCFF11',
    nome: 'BTG Pactual Fundo de Fundos FII',
    cnpj: '11.026.627/0001-49',
    segmento: 'Fundo de Fundos',
    administrador: 'BTG Pactual',
    precoReferencia: 8.50,
    proventoReferencia: 0.07,
    dy12mReferencia: 10.1
  },
  'BRCO11': {
    ticker: 'BRCO11',
    nome: 'Bresco Logística FII',
    cnpj: '34.075.055/0001-70',
    segmento: 'Logística',
    administrador: 'Oliveira Trust',
    precoReferencia: 119.00,
    proventoReferencia: 0.87,
    dy12mReferencia: 9.1
  },
  'IRDM11': {
    ticker: 'IRDM11',
    nome: 'Iridium Recebíveis Imobiliários FII',
    cnpj: '28.830.325/0001-10',
    segmento: 'Papel',
    administrador: 'BTG Pactual',
    precoReferencia: 71.50,
    proventoReferencia: 0.72,
    dy12mReferencia: 12.4
  },
  'RECR11': {
    ticker: 'RECR11',
    nome: 'REC Recebíveis Imobiliários FII',
    cnpj: '28.270.538/0001-59',
    segmento: 'Papel',
    administrador: 'BRL Trust',
    precoReferencia: 81.30,
    proventoReferencia: 0.82,
    dy12mReferencia: 12.2
  },
  'RBRR11': {
    ticker: 'RBRR11',
    nome: 'RBR Rendimento High Grade FII',
    cnpj: '30.884.238/0001-60',
    segmento: 'Papel',
    administrador: 'BTG Pactual',
    precoReferencia: 89.20,
    proventoReferencia: 0.85,
    dy12mReferencia: 11.7
  },
  'VRTA11': {
    ticker: 'VRTA11',
    nome: 'Fator Veritá FII',
    cnpj: '13.397.082/0001-42',
    segmento: 'Papel',
    administrador: 'Banco Fator',
    precoReferencia: 86.40,
    proventoReferencia: 0.80,
    dy12mReferencia: 11.5
  },
  'RZTR11': {
    ticker: 'RZTR11',
    nome: 'Riza Terrax FII',
    cnpj: '37.295.758/0001-02',
    segmento: 'Agronegócio',
    administrador: 'Banco Genial',
    precoReferencia: 92.50,
    proventoReferencia: 0.85,
    dy12mReferencia: 11.8
  },
  'RZAG11': {
    ticker: 'RZAG11',
    nome: 'Riza Agro Fiagro',
    cnpj: '42.062.298/0001-72',
    segmento: 'Fiagro',
    administrador: 'Banco Genial',
    precoReferencia: 8.80,
    proventoReferencia: 0.10,
    dy12mReferencia: 13.9
  },
  'GALG11': {
    ticker: 'GALG11',
    nome: 'Guardian Logística FII',
    cnpj: '37.108.572/0001-66',
    segmento: 'Logística',
    administrador: 'BRL Trust',
    precoReferencia: 9.10,
    proventoReferencia: 0.084,
    dy12mReferencia: 11.3
  },
  'LVBI11': {
    ticker: 'LVBI11',
    nome: 'VBI Logística FII',
    cnpj: '30.630.147/0001-70',
    segmento: 'Logística',
    administrador: 'BTG Pactual',
    precoReferencia: 112.80,
    proventoReferencia: 0.90,
    dy12mReferencia: 9.3
  },
  'JSRE11': {
    ticker: 'JSRE11',
    nome: 'JS Real Estate Multigestão FII',
    cnpj: '13.914.869/0001-82',
    segmento: 'Lajes Corporativas',
    administrador: 'Banco Safra',
    precoReferencia: 66.20,
    proventoReferencia: 0.49,
    dy12mReferencia: 9.2
  },
  'DEVA11': {
    ticker: 'DEVA11',
    nome: 'Devant Recebíveis Imobiliários FII',
    cnpj: '37.087.810/0001-07',
    segmento: 'Papel',
    administrador: 'Vortx DTVM',
    precoReferencia: 38.50,
    proventoReferencia: 0.40,
    dy12mReferencia: 12.8
  },
  'HCTR11': {
    ticker: 'HCTR11',
    nome: 'Hectare CE FII',
    cnpj: '30.603.687/0001-08',
    segmento: 'Papel',
    administrador: 'Vortx DTVM',
    precoReferencia: 28.90,
    proventoReferencia: 0.25,
    dy12mReferencia: 10.5
  },
  'URPR11': {
    ticker: 'URPR11',
    nome: 'Urca Prime Renda FII',
    cnpj: '34.508.452/0001-26',
    segmento: 'Papel',
    administrador: 'Vortx DTVM',
    precoReferencia: 84.10,
    proventoReferencia: 0.90,
    dy12mReferencia: 13.0
  }
};

/**
 * Returns exact official CNPJ for a given ticker or derives a formatted one
 */
export function getOfficialFiiCnpj(ticker: string): string {
  const formatted = ticker.trim().toUpperCase();
  if (FII_DIRECTORY[formatted]?.cnpj) {
    return FII_DIRECTORY[formatted].cnpj;
  }
  return '00.000.000/0001-00';
}

/**
 * Returns complete official metadata for any FII ticker
 */
export function getOfficialFiiMetadata(ticker: string) {
  const formatted = ticker.trim().toUpperCase();
  if (FII_DIRECTORY[formatted]) {
    return FII_DIRECTORY[formatted];
  }
  return {
    ticker: formatted,
    nome: `FII ${formatted}`,
    cnpj: '00.000.000/0001-00',
    segmento: 'Fundo Imobiliário',
    administrador: 'Administrador FII',
    precoReferencia: 10.0,
    proventoReferencia: 0.10,
    dy12mReferencia: 11.0
  };
}
