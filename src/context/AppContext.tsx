import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { FIIAsset, PortfolioItem, Portfolio, PortfolioSettings, DividendPayment, BrokerageNote, AppSettings, TabType } from '../types';
import { INITIAL_FIIS, INITIAL_PORTFOLIO, INITIAL_PORTFOLIOS, INITIAL_DIVIDENDS, INITIAL_BROKERAGE_NOTES, INITIAL_SETTINGS } from '../data/mockData';
import { getFiiSchedule } from '../utils/fiiSchedule';
import { getOfficialFiiMetadata, getOfficialFiiCnpj } from '../utils/fiiDatabase';
import { requestBiometricAuthentication } from '../utils/security';

interface AppContextType {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  fiis: FIIAsset[];
  portfolios: Portfolio[];
  activePortfolioId: string;
  setActivePortfolioId: (id: string) => void;
  selectPortfolio: (id: string) => boolean;
  activePortfolio: Portfolio | null;
  isConsolidatedView: boolean;
  portfolio: PortfolioItem[];
  dividends: DividendPayment[];
  notes: BrokerageNote[];
  settings: AppSettings;
  effectiveSettings: AppSettings;
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  isSyncingNet: boolean;
  isOnline: boolean;
  lastSyncTime: string | null;
  syncStatusMessage: string | null;
  isAppLocked: boolean;
  unlockApp: (enteredPin?: string) => boolean;
  lockApp: () => void;
  setupSecurity: (pin: string, tipo: 'pin' | 'biometria' | 'ambos', tempoBloqueio?: 'imediato' | '1min' | '5min') => void;
  disableSecurity: (pinConfirm: string) => boolean;
  triggerBiometricUnlock: () => Promise<boolean>;
  unlockedPortfolioIds: string[];
  portfolioSecurityChallenge: Portfolio | null;
  setPortfolioSecurityChallenge: (p: Portfolio | null) => void;
  unlockPortfolio: (portfolioId: string, enteredPin?: string) => boolean;
  triggerBiometricUnlockPortfolio: (portfolioId: string) => Promise<boolean>;
  setupPortfolioSecurity: (portfolioId: string, pin: string, tipo?: 'pin' | 'biometria' | 'ambos') => void;
  disablePortfolioSecurity: (portfolioId: string, pinConfirm: string) => boolean;
  updatePortfolioSettings: (portfolioId: string, customSettings: Partial<PortfolioSettings> | null) => void;
  syncProventosFromNet: (customTickers?: string[]) => Promise<{ success: boolean; count: number }>;
  createPortfolio: (data: {
    nome: string;
    descricao?: string;
    cor?: string;
    icone?: string;
    objetivoRendaMensal?: number;
    initialItems?: PortfolioItem[];
    settings?: PortfolioSettings;
  }) => Portfolio;
  updatePortfolio: (id: string, data: Partial<Portfolio>) => void;
  deletePortfolio: (id: string) => boolean;
  duplicatePortfolio: (id: string, newName?: string) => Portfolio;
  transferOrCopyAsset: (
    fromId: string,
    toId: string,
    ticker: string,
    cotas: number,
    mode: 'move' | 'copy'
  ) => void;
  updateCotas: (ticker: string, cotas: number, precoMedio?: number, targetPortfolioId?: string) => void;
  addFiiToPortfolio: (ticker: string, cotas: number, precoMedio: number, targetPortfolioId?: string) => void;
  removeFiiFromPortfolio: (ticker: string, targetPortfolioId?: string) => void;
  addDividend: (div: Omit<DividendPayment, 'id'>) => void;
  updateDividendPayment: (id: string, updates: Partial<DividendPayment>) => void;
  deleteDividendPayment: (id: string) => void;
  addBrokerageNote: (note: Omit<BrokerageNote, 'id'>, targetPortfolioId?: string) => void;
  importNotesBatch: (notes: Omit<BrokerageNote, 'id'>[], targetPortfolioId?: string) => void;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  resetAllData: () => void;
  loadDemoData: () => void;
  getFormattedCurrency: (val: number) => string;
  getFormattedNumber: (val: number, isQuota?: boolean) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<TabType>('proventos');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-08');

  const sanitizeFiis = (list: FIIAsset[]): FIIAsset[] => {
    return list.map(f => {
      const ticker = f.ticker.toUpperCase();
      const meta = getOfficialFiiMetadata(ticker);
      const cnpj = (f.cnpj && f.cnpj !== '00.000.000/0001-00') ? f.cnpj : meta.cnpj;
      const nome = (f.nome && f.nome !== f.ticker && f.nome !== `${f.ticker} FII`) ? f.nome : meta.nome;
      const administrador = (f.administrador && f.administrador !== 'Administrador' && f.administrador !== 'Administradora B3') ? f.administrador : meta.administrador;
      const segmento = (f.segmento && f.segmento !== 'FII' && f.segmento !== 'FII Geral') ? f.segmento : meta.segmento;

      let item: FIIAsset = {
        ...f,
        ticker,
        cnpj,
        nome,
        administrador,
        segmento
      };

      if (ticker === 'SNCI11' && item.ultimoProvento !== 1.00) {
        item = { ...item, ultimoProvento: 1.00, precoAtual: item.precoAtual < 30 ? 92.30 : item.precoAtual };
      }
      if (ticker === 'SNEL11' && (item.ultimoProvento > 0.30 || item.ultimoProvento < 0.05)) {
        item = { ...item, ultimoProvento: 0.10, precoAtual: item.precoAtual > 30 ? 9.10 : item.precoAtual };
      }
      if (ticker === 'APTO11' && (item.ultimoProvento !== 0.09 || item.precoAtual > 9.0)) {
        item = { ...item, ultimoProvento: 0.09, precoAtual: 8.05, dy12m: 13.09 };
      }
      if (ticker === 'EQIR11' && item.ultimoProvento !== 0.10) {
        item = { ...item, ultimoProvento: 0.10, precoAtual: item.precoAtual > 30 ? 8.45 : item.precoAtual };
      }
      if (ticker === 'SNAG11' && item.ultimoProvento !== 0.12) {
        item = { ...item, ultimoProvento: 0.12, precoAtual: item.precoAtual > 30 ? 10.05 : item.precoAtual };
      }
      if (ticker === 'TGAR11' && (item.ultimoProvento !== 0.72 || item.precoAtual > 80)) {
        item = { ...item, ultimoProvento: 0.72, precoAtual: 43.00, dy12m: 19.5 };
      }
      if (ticker === 'JURO11' && item.ultimoProvento < 0.50) {
        item = { ...item, ultimoProvento: 1.15, precoAtual: item.precoAtual < 30 ? 101.20 : item.precoAtual };
      }
      if (ticker === 'VINO11' && (item.ultimoProvento > 0.20 || item.ultimoProvento < 0.02)) {
        item = { ...item, ultimoProvento: 0.04, precoAtual: item.precoAtual > 30 ? 6.85 : item.precoAtual };
      }
      if (ticker === 'VGIR11' && (item.ultimoProvento > 0.50 || item.ultimoProvento < 0.05)) {
        item = { ...item, ultimoProvento: 0.13, precoAtual: item.precoAtual > 30 ? 9.70 : item.precoAtual };
      }
      return item;
    });
  };

  const sanitizeDividends = (list: DividendPayment[]): DividendPayment[] => {
    return list.map(d => {
      const ticker = d.ticker.toUpperCase();
      let pCota = d.proventoPorCota;
      if (ticker === 'SNCI11' && (d.monthYear === '2026-08' || pCota !== 1.00)) pCota = 1.00;
      if (ticker === 'SNEL11' && (pCota > 0.30 || pCota < 0.05)) pCota = 0.10;
      if (ticker === 'APTO11' && (d.monthYear === '2026-08' || pCota === 0.10)) pCota = 0.09;
      if (ticker === 'EQIR11' && (d.monthYear === '2026-08' || pCota === 0.11)) pCota = 0.10;
      if (ticker === 'SNAG11' && (d.monthYear === '2026-08' || pCota === 0.11)) pCota = 0.12;
      if (ticker === 'TGAR11' && (d.monthYear === '2026-08' || pCota > 1.00)) pCota = 0.72;
      if (ticker === 'JURO11' && pCota < 0.50) pCota = 1.15;
      if (ticker === 'VINO11' && (pCota > 0.20 || pCota < 0.02)) pCota = 0.04;
      if (ticker === 'VGIR11' && (pCota > 0.50 || pCota < 0.05)) pCota = 0.13;

      const schedule = getFiiSchedule(ticker, d.monthYear);
      const isReceived = schedule.status === 'RECEBIDO';
      const inferredFonte: 'FUNDOS_NET' | 'PREVISAO' | 'MANUAL' =
        d.fonte === 'MANUAL' ? 'MANUAL' : (schedule.hasAnnounced ? 'FUNDOS_NET' : 'PREVISAO');

      return {
        ...d,
        proventoPorCota: pCota,
        total: d.cotas * pCota,
        dataPagamento: schedule.dataPagamento,
        dataBase: schedule.dataBase,
        status: schedule.status,
        fonte: inferredFonte
      };
    });
  };

  const [fiis, setFiis] = useState<FIIAsset[]>(() => {
    const saved = localStorage.getItem('fii_app_fiis');
    const raw = saved ? JSON.parse(saved) : INITIAL_FIIS;
    return sanitizeFiis(raw);
  });

  const [portfolios, setPortfolios] = useState<Portfolio[]>(() => {
    const saved = localStorage.getItem('fii_app_portfolios');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
    // Backward compatibility: check if legacy single portfolio was saved
    const legacySaved = localStorage.getItem('fii_app_portfolio');
    if (legacySaved) {
      try {
        const legacyItems = JSON.parse(legacySaved);
        if (Array.isArray(legacyItems) && legacyItems.length > 0) {
          return [
            {
              id: 'carteira-principal',
              nome: 'Carteira Principal',
              descricao: 'Portfólio principal focado em dividendos mensais e renda passiva',
              cor: '#10B981',
              icone: 'wallet',
              objetivoRendaMensal: 3000,
              items: legacyItems,
              createdAt: '2025-01-10',
              isDefault: true
            },
            ...INITIAL_PORTFOLIOS.filter(p => p.id !== 'carteira-principal')
          ];
        }
      } catch {}
    }
    return INITIAL_PORTFOLIOS;
  });

  const [activePortfolioId, setActivePortfolioId] = useState<string>(() => {
    const saved = localStorage.getItem('fii_app_active_portfolio_id');
    return saved || 'carteira-principal';
  });

  const activePortfolio = useMemo(() => {
    if (activePortfolioId === 'all') return null;
    return portfolios.find(p => p.id === activePortfolioId) || portfolios[0] || null;
  }, [portfolios, activePortfolioId]);

  const isConsolidatedView = activePortfolioId === 'all';

  // Derived portfolio items: if 'all', consolidate across all portfolios
  const portfolio = useMemo<PortfolioItem[]>(() => {
    if (activePortfolioId !== 'all') {
      return activePortfolio ? activePortfolio.items : [];
    }

    // Consolidated: group by ticker, sum cotas and weighted avg price
    const tickerMap = new Map<string, { totalCotas: number; totalCost: number }>();
    portfolios.forEach(p => {
      p.items.forEach(item => {
        const upper = item.ticker.toUpperCase();
        const current = tickerMap.get(upper) || { totalCotas: 0, totalCost: 0 };
        current.totalCotas += item.cotas;
        current.totalCost += item.cotas * item.precoMedio;
        tickerMap.set(upper, current);
      });
    });

    const consolidated: PortfolioItem[] = [];
    tickerMap.forEach((val, ticker) => {
      consolidated.push({
        ticker,
        cotas: val.totalCotas,
        precoMedio: val.totalCotas > 0 ? Number((val.totalCost / val.totalCotas).toFixed(2)) : 0
      });
    });
    return consolidated;
  }, [portfolios, activePortfolioId, activePortfolio]);

  const [dividends, setDividends] = useState<DividendPayment[]>(() => {
    const saved = localStorage.getItem('fii_app_dividends');
    const raw = saved ? JSON.parse(saved) : INITIAL_DIVIDENDS;
    return sanitizeDividends(raw);
  });

  const [notes, setNotes] = useState<BrokerageNote[]>(() => {
    const saved = localStorage.getItem('fii_app_notes');
    return saved ? JSON.parse(saved) : INITIAL_BROKERAGE_NOTES;
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('fii_app_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_SETTINGS,
          ...parsed,
          usarPrevisao: parsed.usarPrevisao ?? false,
          bloqueioSegurancaAtivo: parsed.bloqueioSegurancaAtivo ?? false,
          tipoSeguranca: parsed.tipoSeguranca ?? 'ambos',
          pinCode: parsed.pinCode ?? '',
          tempoBloqueioAuto: parsed.tempoBloqueioAuto ?? 'imediato'
        };
      } catch {
        return INITIAL_SETTINGS;
      }
    }
    return INITIAL_SETTINGS;
  });

  const [isAppLocked, setIsAppLocked] = useState<boolean>(() => Boolean(settings.bloqueioSegurancaAtivo));
  const [unlockedPortfolioIds, setUnlockedPortfolioIds] = useState<string[]>([]);
  const [portfolioSecurityChallenge, setPortfolioSecurityChallenge] = useState<Portfolio | null>(null);

  // Calculate effective settings dynamically: active portfolio settings override global settings
  const effectiveSettings = useMemo<AppSettings>(() => {
    if (isConsolidatedView || !activePortfolio || !activePortfolio.settings) {
      return settings;
    }
    const pSet = activePortfolio.settings;
    return {
      ...settings,
      usarPrevisao: pSet.usarPrevisao !== undefined ? pSet.usarPrevisao : settings.usarPrevisao,
      modoPrivacidade: pSet.modoPrivacidade !== undefined ? pSet.modoPrivacidade : settings.modoPrivacidade,
      usarPrecoMedio: pSet.usarPrecoMedio !== undefined ? pSet.usarPrecoMedio : settings.usarPrecoMedio,
      bloqueioSegurancaAtivo: pSet.bloqueioSegurancaAtivo !== undefined ? pSet.bloqueioSegurancaAtivo : settings.bloqueioSegurancaAtivo,
      tipoSeguranca: pSet.tipoSeguranca || settings.tipoSeguranca,
      pinCode: pSet.pinCode || settings.pinCode
    };
  }, [settings, activePortfolio, isConsolidatedView]);

  const selectPortfolio = useCallback((id: string): boolean => {
    if (id === 'all') {
      setActivePortfolioId('all');
      return true;
    }
    const target = portfolios.find(p => p.id === id);
    if (!target) return false;

    // Check if this portfolio has a dedicated PIN lock and is not yet unlocked
    if (target.settings?.bloqueioSegurancaAtivo && target.settings?.pinCode) {
      if (!unlockedPortfolioIds.includes(target.id)) {
        setPortfolioSecurityChallenge(target);
        return false;
      }
    }

    setActivePortfolioId(id);
    return true;
  }, [portfolios, unlockedPortfolioIds]);

  const unlockPortfolio = useCallback((portfolioId: string, enteredPin?: string): boolean => {
    const target = portfolios.find(p => p.id === portfolioId);
    if (!target) return false;

    if (!target.settings?.bloqueioSegurancaAtivo) {
      setUnlockedPortfolioIds(prev => [...new Set([...prev, portfolioId])]);
      setActivePortfolioId(portfolioId);
      setPortfolioSecurityChallenge(null);
      return true;
    }

    if (enteredPin && enteredPin === target.settings.pinCode) {
      setUnlockedPortfolioIds(prev => [...new Set([...prev, portfolioId])]);
      setActivePortfolioId(portfolioId);
      setPortfolioSecurityChallenge(null);
      return true;
    }
    return false;
  }, [portfolios]);

  const triggerBiometricUnlockPortfolio = useCallback(async (portfolioId: string): Promise<boolean> => {
    const target = portfolios.find(p => p.id === portfolioId);
    if (!target) return false;

    const result = await requestBiometricAuthentication();
    if (result.success) {
      setUnlockedPortfolioIds(prev => [...new Set([...prev, portfolioId])]);
      setActivePortfolioId(portfolioId);
      setPortfolioSecurityChallenge(null);
      return true;
    }
    return false;
  }, [portfolios]);

  const setupPortfolioSecurity = useCallback((
    portfolioId: string,
    pin: string,
    tipo: 'pin' | 'biometria' | 'ambos' = 'ambos'
  ) => {
    setPortfolios(prev =>
      prev.map(p => {
        if (p.id !== portfolioId) return p;
        return {
          ...p,
          settings: {
            ...(p.settings || {}),
            bloqueioSegurancaAtivo: true,
            pinCode: pin,
            tipoSeguranca: tipo
          }
        };
      })
    );
    setUnlockedPortfolioIds(prev => [...new Set([...prev, portfolioId])]);
  }, []);

  const disablePortfolioSecurity = useCallback((portfolioId: string, pinConfirm: string): boolean => {
    const target = portfolios.find(p => p.id === portfolioId);
    if (!target) return false;

    if (pinConfirm === target.settings?.pinCode) {
      setPortfolios(prev =>
        prev.map(p => {
          if (p.id !== portfolioId) return p;
          return {
            ...p,
            settings: {
              ...(p.settings || {}),
              bloqueioSegurancaAtivo: false,
              pinCode: ''
            }
          };
        })
      );
      return true;
    }
    return false;
  }, [portfolios]);

  const updatePortfolioSettings = useCallback((
    portfolioId: string,
    customSettings: Partial<PortfolioSettings> | null
  ) => {
    setPortfolios(prev =>
      prev.map(p => {
        if (p.id !== portfolioId) return p;
        if (customSettings === null) {
          // Reset to inherit global settings
          const { settings: _, ...rest } = p;
          return rest;
        }
        return {
          ...p,
          settings: {
            ...(p.settings || {}),
            ...customSettings
          }
        };
      })
    );
  }, []);

  const lockApp = useCallback(() => {
    if (settings.bloqueioSegurancaAtivo) {
      setIsAppLocked(true);
    }
  }, [settings.bloqueioSegurancaAtivo]);

  const unlockApp = useCallback((enteredPin?: string): boolean => {
    if (!settings.bloqueioSegurancaAtivo) {
      setIsAppLocked(false);
      return true;
    }
    if (enteredPin && enteredPin === settings.pinCode) {
      setIsAppLocked(false);
      return true;
    }
    return false;
  }, [settings.bloqueioSegurancaAtivo, settings.pinCode]);

  const triggerBiometricUnlock = useCallback(async (): Promise<boolean> => {
    if (!settings.bloqueioSegurancaAtivo) {
      setIsAppLocked(false);
      return true;
    }
    const result = await requestBiometricAuthentication();
    if (result.success) {
      setIsAppLocked(false);
      return true;
    }
    return false;
  }, [settings.bloqueioSegurancaAtivo]);

  const setupSecurity = useCallback((
    pin: string,
    tipo: 'pin' | 'biometria' | 'ambos',
    tempoBloqueio: 'imediato' | '1min' | '5min' = 'imediato'
  ) => {
    const updated = {
      bloqueioSegurancaAtivo: true,
      pinCode: pin,
      tipoSeguranca: tipo,
      tempoBloqueioAuto: tempoBloqueio
    };
    updateSettings(updated);
    setIsAppLocked(false);
  }, []);

  const disableSecurity = useCallback((pinConfirm: string): boolean => {
    if (pinConfirm === settings.pinCode) {
      updateSettings({
        bloqueioSegurancaAtivo: false,
        pinCode: ''
      });
      setIsAppLocked(false);
      return true;
    }
    return false;
  }, [settings.pinCode]);

  const [isSyncingNet, setIsSyncingNet] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(() => typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(() => {
    return localStorage.getItem('fii_app_last_sync') || null;
  });
  const [syncStatusMessage, setSyncStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('fii_app_fiis', JSON.stringify(fiis));
  }, [fiis]);

  useEffect(() => {
    localStorage.setItem('fii_app_portfolios', JSON.stringify(portfolios));
  }, [portfolios]);

  useEffect(() => {
    localStorage.setItem('fii_app_active_portfolio_id', activePortfolioId);
  }, [activePortfolioId]);

  useEffect(() => {
    localStorage.setItem('fii_app_dividends', JSON.stringify(dividends));
  }, [dividends]);

  useEffect(() => {
    localStorage.setItem('fii_app_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('fii_app_settings', JSON.stringify(settings));
  }, [settings]);

  // Main automatic web sync function for proventos & FII quotes
  const syncProventosFromNet = useCallback(
    async (customTickers?: string[]): Promise<{ success: boolean; count: number }> => {
      // Offline Guard: Use cached localStorage data
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setIsSyncingNet(false);
        setSyncStatusMessage('📱 Sem conexão. Exibindo dados salvos em cache local.');
        setTimeout(() => setSyncStatusMessage(null), 4000);
        return { success: false, count: 0 };
      }

      setIsSyncingNet(true);
      setSyncStatusMessage('Conectando à internet e buscando proventos...');

      // Gather all tickers across all portfolios
      const allPortfolioTickers = portfolios.flatMap(p => p.items.map(item => item.ticker));
      const tickersToSync = customTickers && customTickers.length > 0
        ? customTickers
        : Array.from(new Set([...allPortfolioTickers, ...fiis.map(f => f.ticker)]));

      if (tickersToSync.length === 0) {
        setIsSyncingNet(false);
        setSyncStatusMessage('Nenhum FII cadastrado para sincronizar.');
        return { success: false, count: 0 };
      }

      try {
        const response = await fetch('/api/fii/sync-proventos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tickers: tickersToSync, monthYear: selectedMonth })
        });

        if (!response.ok) {
          throw new Error(`Erro na resposta do servidor: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
          const nowFormatted = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
          setLastSyncTime(nowFormatted);
          localStorage.setItem('fii_app_last_sync', nowFormatted);

          let updatedFiisCount = 0;
          let newDividendsCount = 0;

          // 1. Update FII Assets list with fresh prices & proventos
          if (data.fiis && Array.isArray(data.fiis)) {
            setFiis(prevFiis => {
              const updated = [...prevFiis];
              data.fiis.forEach((newFii: any) => {
                const idx = updated.findIndex(f => f.ticker === newFii.ticker);
                if (idx >= 0) {
                  updated[idx] = {
                    ...updated[idx],
                    precoAtual: newFii.precoAtual || updated[idx].precoAtual,
                    ultimoProvento: newFii.ultimoProvento || updated[idx].ultimoProvento,
                    dy12m: newFii.dy12m || updated[idx].dy12m,
                    cnpj: newFii.cnpj && newFii.cnpj !== '00.000.000/0001-00' ? newFii.cnpj : updated[idx].cnpj
                  };
                  updatedFiisCount++;
                } else {
                  updated.push({
                    ticker: newFii.ticker,
                    nome: newFii.nome || `${newFii.ticker} FII`,
                    cnpj: newFii.cnpj || '00.000.000/0001-00',
                    segmento: newFii.segmento || 'FII',
                    administrador: newFii.administrador || 'Administrador',
                    precoAtual: newFii.precoAtual || 10.0,
                    ultimoProvento: newFii.ultimoProvento || 0.1,
                    dy12m: newFii.dy12m || 10.0
                  });
                  updatedFiisCount++;
                }
              });
              return updated;
            });
          }

          // 2. Merge automatic proventos into user's dividends list
          if (data.proventos && Array.isArray(data.proventos) && data.proventos.length > 0) {
            setDividends(prevDivs => {
              let updatedDivs = [...prevDivs];

              data.proventos.forEach((pNet: any) => {
                // Find registered cotas for this ticker from current active portfolio or consolidated
                const pItem = portfolio.find(item => item.ticker === pNet.ticker);
                const userCotas = pItem ? pItem.cotas : 0;
                
                const existingIdx = updatedDivs.findIndex(
                  d => d.ticker === pNet.ticker && d.monthYear === pNet.monthYear
                );

                if (existingIdx >= 0) {
                  const activeCotas = userCotas > 0 ? userCotas : updatedDivs[existingIdx].cotas;
                  const calculatedTotal = activeCotas * pNet.proventoPorCota;
                  updatedDivs[existingIdx] = {
                    ...updatedDivs[existingIdx],
                    proventoPorCota: pNet.proventoPorCota,
                    cotas: activeCotas,
                    total: calculatedTotal,
                    dataPagamento: pNet.dataPagamento || updatedDivs[existingIdx].dataPagamento,
                    dataBase: pNet.dataBase || updatedDivs[existingIdx].dataBase,
                    status: pNet.status || updatedDivs[existingIdx].status,
                    fonte: pNet.fonte || updatedDivs[existingIdx].fonte || 'FUNDOS_NET'
                  };
                } else if (userCotas > 0) {
                  const calculatedTotal = userCotas * pNet.proventoPorCota;
                  const newDivRecord: DividendPayment = {
                    id: 'net-' + pNet.ticker + '-' + pNet.monthYear + '-' + Date.now(),
                    ticker: pNet.ticker,
                    monthYear: pNet.monthYear || '2026-08',
                    cotas: userCotas,
                    proventoPorCota: pNet.proventoPorCota,
                    total: calculatedTotal,
                    dataPagamento: pNet.dataPagamento || '2026-08-15',
                    dataBase: pNet.dataBase || '2026-07-31',
                    tipo: pNet.tipo || 'Rendimento',
                    status: pNet.status === 'RECEBIDO' ? 'RECEBIDO' : 'A RECEBER',
                    fonte: pNet.fonte || 'FUNDOS_NET'
                  };
                  updatedDivs.unshift(newDivRecord);
                  newDividendsCount++;
                }
              });

              return updatedDivs;
            });
          }

          const msg = `🟢 Proventos e cotações atualizados automaticamente da B3 / Web!`;
          setSyncStatusMessage(msg);
          setTimeout(() => setSyncStatusMessage(null), 5000);
          setIsSyncingNet(false);
          return { success: true, count: newDividendsCount + updatedFiisCount };
        } else {
          throw new Error('Falha na resposta do servidor.');
        }
      } catch (err: any) {
        console.error('Erro na sincronização de proventos:', err);
        setSyncStatusMessage(`⚠️ Erro ao atualizar da Net. Mantendo dados locais.`);
        setTimeout(() => setSyncStatusMessage(null), 5000);
        setIsSyncingNet(false);
        return { success: false, count: 0 };
      }
    },
    [portfolios, portfolio, fiis, selectedMonth]
  );

  // Sync automatically on first mount if not synced recently
  useEffect(() => {
    const timer = setTimeout(() => {
      syncProventosFromNet();
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // Helper to determine destination portfolio id
  const getTargetPortfolioId = useCallback((explicitTarget?: string) => {
    if (explicitTarget && portfolios.some(p => p.id === explicitTarget)) {
      return explicitTarget;
    }
    if (activePortfolioId !== 'all') {
      return activePortfolioId;
    }
    return portfolios[0]?.id || 'carteira-principal';
  }, [portfolios, activePortfolioId]);

  // Portfolio CRUD operations
  const createPortfolio = useCallback((data: {
    nome: string;
    descricao?: string;
    cor?: string;
    icone?: string;
    objetivoRendaMensal?: number;
    initialItems?: PortfolioItem[];
    settings?: PortfolioSettings;
  }): Portfolio => {
    const newPort: Portfolio = {
      id: 'carteira-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      nome: data.nome.trim() || 'Nova Carteira',
      descricao: data.descricao?.trim() || '',
      cor: data.cor || '#10B981',
      icone: data.icone || 'wallet',
      objetivoRendaMensal: data.objetivoRendaMensal || 0,
      items: data.initialItems || [],
      settings: data.settings,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setPortfolios(prev => [...prev, newPort]);
    setActivePortfolioId(newPort.id);
    return newPort;
  }, []);

  const updatePortfolio = useCallback((id: string, data: Partial<Portfolio>) => {
    setPortfolios(prev =>
      prev.map(p => (p.id === id ? { ...p, ...data } : p))
    );
  }, []);

  const deletePortfolio = useCallback((id: string): boolean => {
    if (portfolios.length <= 1) {
      return false; // Retain at least 1 portfolio
    }
    setPortfolios(prev => prev.filter(p => p.id !== id));
    if (activePortfolioId === id) {
      const remaining = portfolios.filter(p => p.id !== id);
      setActivePortfolioId(remaining[0]?.id || 'all');
    }
    return true;
  }, [portfolios, activePortfolioId]);

  const duplicatePortfolio = useCallback((id: string, newName?: string): Portfolio => {
    const target = portfolios.find(p => p.id === id) || portfolios[0];
    const cloned: Portfolio = {
      ...target,
      id: 'carteira-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      nome: newName || `${target.nome} (Cópia)`,
      items: target.items.map(item => ({ ...item })),
      createdAt: new Date().toISOString().split('T')[0],
      isDefault: false
    };
    setPortfolios(prev => [...prev, cloned]);
    setActivePortfolioId(cloned.id);
    return cloned;
  }, [portfolios]);

  const transferOrCopyAsset = useCallback((
    fromId: string,
    toId: string,
    ticker: string,
    cotas: number,
    mode: 'move' | 'copy'
  ) => {
    const cleanTicker = ticker.trim().toUpperCase();
    if (fromId === toId || cotas <= 0) return;

    setPortfolios(prev => {
      const fromPort = prev.find(p => p.id === fromId);
      const toPort = prev.find(p => p.id === toId);
      if (!fromPort || !toPort) return prev;

      const fromItem = fromPort.items.find(item => item.ticker === cleanTicker);
      if (!fromItem) return prev;

      const qty = Math.min(cotas, fromItem.cotas);
      if (qty <= 0) return prev;

      const price = fromItem.precoMedio;

      return prev.map(p => {
        if (p.id === fromId) {
          if (mode === 'move') {
            const newCotas = fromItem.cotas - qty;
            const updatedItems = newCotas > 0
              ? p.items.map(it => it.ticker === cleanTicker ? { ...it, cotas: newCotas } : it)
              : p.items.filter(it => it.ticker !== cleanTicker);
            return { ...p, items: updatedItems };
          }
          return p;
        }

        if (p.id === toId) {
          const existing = p.items.find(it => it.ticker === cleanTicker);
          if (existing) {
            const totalCotas = existing.cotas + qty;
            const newAvg = totalCotas > 0
              ? (existing.cotas * existing.precoMedio + qty * price) / totalCotas
              : price;
            return {
              ...p,
              items: p.items.map(it => it.ticker === cleanTicker ? { ...it, cotas: totalCotas, precoMedio: Number(newAvg.toFixed(2)) } : it)
            };
          } else {
            return {
              ...p,
              items: [...p.items, { ticker: cleanTicker, cotas: qty, precoMedio: price }]
            };
          }
        }

        return p;
      });
    });
  }, []);

  const updateCotas = useCallback((ticker: string, cotas: number, precoMedio?: number, targetPortfolioId?: string) => {
    const cleanTicker = ticker.trim().toUpperCase();
    const targetId = getTargetPortfolioId(targetPortfolioId);

    // Automatically ensure FII metadata with real CNPJ exists in fiis state
    setFiis(prev => {
      if (!prev.some(f => f.ticker === cleanTicker)) {
        const meta = getOfficialFiiMetadata(cleanTicker);
        return [
          ...prev,
          {
            ticker: cleanTicker,
            nome: meta.nome,
            cnpj: meta.cnpj,
            segmento: meta.segmento,
            administrador: meta.administrador,
            precoAtual: meta.precoReferencia,
            ultimoProvento: meta.proventoReferencia,
            dy12m: meta.dy12mReferencia
          }
        ];
      }
      return prev;
    });

    setPortfolios(prev => {
      return prev.map(port => {
        if (port.id !== targetId) return port;

        const exists = port.items.some(item => item.ticker === cleanTicker);
        if (exists) {
          return {
            ...port,
            items: port.items.map(item =>
              item.ticker === cleanTicker
                ? {
                    ...item,
                    cotas,
                    precoMedio: precoMedio !== undefined ? precoMedio : item.precoMedio
                  }
                : item
            )
          };
        } else {
          const meta = getOfficialFiiMetadata(cleanTicker);
          return {
            ...port,
            items: [
              ...port.items,
              {
                ticker: cleanTicker,
                cotas,
                precoMedio: precoMedio !== undefined ? precoMedio : meta.precoReferencia
              }
            ]
          };
        }
      });
    });

    // Automatically trigger background web fetch for newly updated ticker
    syncProventosFromNet([cleanTicker]);
  }, [getTargetPortfolioId, syncProventosFromNet]);

  const addFiiToPortfolio = useCallback((ticker: string, cotas: number, precoMedio: number, targetPortfolioId?: string) => {
    updateCotas(ticker, cotas, precoMedio, targetPortfolioId);
  }, [updateCotas]);

  const removeFiiFromPortfolio = useCallback((ticker: string, targetPortfolioId?: string) => {
    const cleanTicker = ticker.trim().toUpperCase();
    const targetId = targetPortfolioId || (activePortfolioId !== 'all' ? activePortfolioId : null);

    setPortfolios(prev => {
      return prev.map(port => {
        if (targetId && port.id !== targetId) return port;
        return {
          ...port,
          items: port.items.filter(item => item.ticker.toUpperCase() !== cleanTicker)
        };
      });
    });
  }, [activePortfolioId]);

  const addDividend = (div: Omit<DividendPayment, 'id'>) => {
    const newDiv: DividendPayment = {
      ...div,
      id: 'div-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4)
    };
    setDividends(prev => [newDiv, ...prev]);
  };

  const updateDividendPayment = useCallback((id: string, updates: Partial<DividendPayment>) => {
    setDividends(prev =>
      prev.map(d => {
        if (d.id === id) {
          const updated = { ...d, ...updates };
          if (updates.proventoPorCota !== undefined || updates.cotas !== undefined) {
            const cotas = updates.cotas ?? d.cotas;
            const pCota = updates.proventoPorCota ?? d.proventoPorCota;
            updated.total = Number((cotas * pCota).toFixed(2));
          }
          return updated;
        }
        return d;
      })
    );
  }, []);

  const deleteDividendPayment = useCallback((id: string) => {
    setDividends(prev => prev.filter(d => d.id !== id));
  }, []);

  const addBrokerageNote = useCallback((note: Omit<BrokerageNote, 'id'>, targetPortfolioId?: string) => {
    const cleanTicker = note.ticker.trim().toUpperCase();
    const targetId = getTargetPortfolioId(targetPortfolioId);
    const newNote: BrokerageNote = {
      ...note,
      ticker: cleanTicker,
      id: 'note-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4)
    };
    setNotes(prev => [newNote, ...prev]);

    // Ensure FII with official CNPJ exists in state
    setFiis(prev => {
      if (!prev.some(f => f.ticker === cleanTicker)) {
        const meta = getOfficialFiiMetadata(cleanTicker);
        return [
          ...prev,
          {
            ticker: cleanTicker,
            nome: meta.nome,
            cnpj: meta.cnpj,
            segmento: meta.segmento,
            administrador: meta.administrador,
            precoAtual: meta.precoReferencia,
            ultimoProvento: meta.proventoReferencia,
            dy12m: meta.dy12mReferencia
          }
        ];
      }
      return prev;
    });

    // Recalculate portfolio items in target portfolio automatically based on buys
    setPortfolios(prev => {
      return prev.map(port => {
        if (port.id !== targetId) return port;
        const existing = port.items.find(p => p.ticker === cleanTicker);
        if (note.operacao === 'COMPRA') {
          if (existing) {
            const totalCotas = existing.cotas + note.quantidade;
            const oldInvested = existing.cotas * existing.precoMedio;
            const newInvested = note.quantidade * note.precoUnitario;
            const newAvgPrice = totalCotas > 0 ? (oldInvested + newInvested) / totalCotas : note.precoUnitario;
            return {
              ...port,
              items: port.items.map(p => p.ticker === cleanTicker ? { ...p, cotas: totalCotas, precoMedio: newAvgPrice } : p)
            };
          } else {
            return {
              ...port,
              items: [...port.items, { ticker: cleanTicker, cotas: note.quantidade, precoMedio: note.precoUnitario }]
            };
          }
        } else {
          if (existing) {
            const totalCotas = Math.max(0, existing.cotas - note.quantidade);
            return {
              ...port,
              items: port.items.map(p => p.ticker === cleanTicker ? { ...p, cotas: totalCotas } : p)
            };
          }
          return port;
        }
      });
    });

    // Sync newly added ticker
    syncProventosFromNet([cleanTicker]);
  }, [getTargetPortfolioId, syncProventosFromNet]);

  const importNotesBatch = useCallback((newNotes: Omit<BrokerageNote, 'id'>[], targetPortfolioId?: string) => {
    newNotes.forEach(n => addBrokerageNote(n, targetPortfolioId));
  }, [addBrokerageNote]);

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const resetAllData = () => {
    const emptyPortfolios: Portfolio[] = [
      {
        id: 'carteira-principal',
        nome: 'Carteira Principal',
        descricao: 'Minha primeira carteira de FIIs',
        cor: '#10B981',
        icone: 'wallet',
        objetivoRendaMensal: 1000,
        items: [],
        createdAt: new Date().toISOString().split('T')[0],
        isDefault: true
      }
    ];
    localStorage.setItem('fii_app_fiis', JSON.stringify(sanitizeFiis(INITIAL_FIIS)));
    localStorage.setItem('fii_app_portfolios', JSON.stringify(emptyPortfolios));
    localStorage.setItem('fii_app_active_portfolio_id', 'carteira-principal');
    localStorage.setItem('fii_app_dividends', JSON.stringify([]));
    localStorage.setItem('fii_app_notes', JSON.stringify([]));
    localStorage.setItem('fii_app_settings', JSON.stringify(INITIAL_SETTINGS));
    localStorage.removeItem('fii_app_last_sync');

    setFiis(sanitizeFiis(INITIAL_FIIS));
    setPortfolios(emptyPortfolios);
    setActivePortfolioId('carteira-principal');
    setDividends([]);
    setNotes([]);
    setSettings(INITIAL_SETTINGS);
    setLastSyncTime(null);
    setSelectedMonth('2026-08');
  };

  const loadDemoData = () => {
    localStorage.setItem('fii_app_fiis', JSON.stringify(sanitizeFiis(INITIAL_FIIS)));
    localStorage.setItem('fii_app_portfolios', JSON.stringify(INITIAL_PORTFOLIOS));
    localStorage.setItem('fii_app_active_portfolio_id', 'carteira-principal');
    localStorage.setItem('fii_app_dividends', JSON.stringify(sanitizeDividends(INITIAL_DIVIDENDS)));
    localStorage.setItem('fii_app_notes', JSON.stringify(INITIAL_BROKERAGE_NOTES));
    localStorage.setItem('fii_app_settings', JSON.stringify(INITIAL_SETTINGS));
    localStorage.setItem('fii_app_last_sync', 'Sincronizado');

    setFiis(sanitizeFiis(INITIAL_FIIS));
    setPortfolios(INITIAL_PORTFOLIOS);
    setActivePortfolioId('carteira-principal');
    setDividends(sanitizeDividends(INITIAL_DIVIDENDS));
    setNotes(INITIAL_BROKERAGE_NOTES);
    setSettings(INITIAL_SETTINGS);
    setLastSyncTime('Sincronizado');
    setSelectedMonth('2026-08');
  };

  const getFormattedCurrency = (val: number): string => {
    if (effectiveSettings.modoPrivacidade) return 'R$ •••••';
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const getFormattedNumber = (val: number, isQuota: boolean = false): string => {
    if (effectiveSettings.modoPrivacidade) return '•••••';
    if (isQuota) {
      return `${val.toLocaleString('pt-BR')} ${val === 1 ? 'cota' : 'cotas'}`;
    }
    return val.toLocaleString('pt-BR');
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        fiis,
        portfolios,
        activePortfolioId,
        setActivePortfolioId,
        selectPortfolio,
        activePortfolio,
        isConsolidatedView,
        portfolio,
        dividends,
        notes,
        settings,
        effectiveSettings,
        selectedMonth,
        setSelectedMonth,
        isSyncingNet,
        isOnline,
        lastSyncTime,
        syncStatusMessage,
        isAppLocked,
        unlockApp,
        lockApp,
        setupSecurity,
        disableSecurity,
        triggerBiometricUnlock,
        unlockedPortfolioIds,
        portfolioSecurityChallenge,
        setPortfolioSecurityChallenge,
        unlockPortfolio,
        triggerBiometricUnlockPortfolio,
        setupPortfolioSecurity,
        disablePortfolioSecurity,
        updatePortfolioSettings,
        syncProventosFromNet,
        createPortfolio,
        updatePortfolio,
        deletePortfolio,
        duplicatePortfolio,
        transferOrCopyAsset,
        updateCotas,
        addFiiToPortfolio,
        removeFiiFromPortfolio,
        addDividend,
        updateDividendPayment,
        deleteDividendPayment,
        addBrokerageNote,
        importNotesBatch,
        updateSettings,
        resetAllData,
        loadDemoData,
        getFormattedCurrency,
        getFormattedNumber
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
