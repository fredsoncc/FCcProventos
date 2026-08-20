import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { ProventosView } from './components/ProventosView';
import { CarteiraView } from './components/CarteiraView';
import { CarteirasView } from './components/CarteirasView';
import { EstatisticasView } from './components/EstatisticasView';
import { ImpostoRendaView } from './components/ImpostoRendaView';
import { ConfiguracoesView } from './components/ConfiguracoesView';
import { BottomNav } from './components/BottomNav';
import { LockScreen } from './components/LockScreen';
import { PortfolioUnlockModal } from './components/PortfolioUnlockModal';

const MainContent: React.FC = () => {
  const { activeTab, settings, isAppLocked, lockApp } = useApp();

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && settings.bloqueioSegurancaAtivo) {
        if (settings.tempoBloqueioAuto === 'imediato') {
          lockApp();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [settings.bloqueioSegurancaAtivo, settings.tempoBloqueioAuto, lockApp]);

  const renderCurrentView = () => {
    switch (activeTab) {
      case 'proventos':
        return <ProventosView />;
      case 'carteira':
        return <CarteiraView />;
      case 'carteiras':
        return <CarteirasView />;
      case 'estatisticas':
        return <EstatisticasView />;
      case 'ir':
        return <ImpostoRendaView />;
      case 'configuracoes':
        return <ConfiguracoesView />;
      default:
        return <ProventosView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 transition-colors duration-200 antialiased selection:bg-emerald-500 selection:text-white">
      {/* Security Lock Screen Overlay */}
      {isAppLocked && <LockScreen />}
      
      {/* Portfolio-Specific PIN & Biometrics Challenge Modal */}
      <PortfolioUnlockModal />

      <div className="mx-auto max-w-md relative min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            {renderCurrentView()}
          </motion.div>
        </AnimatePresence>
        <BottomNav />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
