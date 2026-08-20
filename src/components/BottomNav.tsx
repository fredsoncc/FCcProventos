import React from 'react';
import { DollarSign, Wallet, BarChart3, FileText, Layers, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TabType } from '../types';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useApp();

  const navItems: { id: TabType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'proventos', label: 'PROVENTOS', icon: DollarSign },
    { id: 'carteira', label: 'MINHA CARTEIRA', icon: Wallet },
    { id: 'carteiras', label: 'CARTEIRAS', icon: Layers },
    { id: 'estatisticas', label: 'GRÁFICOS', icon: BarChart3 },
    { id: 'ir', label: 'I. RENDA', icon: FileText },
    { id: 'configuracoes', label: 'AJUSTES', icon: Settings }
  ];

  const isDarkTab = activeTab !== 'configuracoes';

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/90 backdrop-blur-xl border-t border-slate-800/90 shadow-[0_-8px_30px_rgba(0,0,0,0.5)] px-1.5 py-1.5 max-w-md mx-auto">
      <div className="grid grid-cols-6 gap-1 items-center text-center">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-2 px-0.5 rounded-xl transition-all duration-150 relative ${
                isActive
                  ? 'text-emerald-400 font-bold bg-emerald-500/15 border border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
              }`}
            >
              <Icon className={`w-4.5 h-4.5 mb-1 transition-transform ${isActive ? 'text-emerald-400 scale-110' : 'text-slate-400'}`} />
              <span className="text-[8.5px] font-semibold uppercase tracking-wider truncate w-full leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
