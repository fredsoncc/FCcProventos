import React, { useState, useEffect } from 'react';
import { Shield, Lock, Fingerprint, KeyRound, Check, X, AlertCircle, Sparkles, CheckCircle2, ShieldCheck, Timer, Briefcase } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  portfolioId?: string;
}

export const SecurityModal: React.FC<SecurityModalProps> = ({ isOpen, onClose, portfolioId }) => {
  const {
    settings,
    setupSecurity,
    disableSecurity,
    lockApp,
    portfolios,
    setupPortfolioSecurity,
    disablePortfolioSecurity
  } = useApp();

  const targetPortfolio = portfolioId ? portfolios.find(p => p.id === portfolioId) : null;
  const isPortfolioLevel = Boolean(portfolioId && targetPortfolio);

  const currentIsActive = isPortfolioLevel
    ? Boolean(targetPortfolio?.settings?.bloqueioSegurancaAtivo)
    : settings.bloqueioSegurancaAtivo;

  const currentPin = isPortfolioLevel
    ? targetPortfolio?.settings?.pinCode || ''
    : settings.pinCode || '';

  const currentTipo = isPortfolioLevel
    ? targetPortfolio?.settings?.tipoSeguranca || 'ambos'
    : settings.tipoSeguranca || 'ambos';

  const [step, setStep] = useState<'main' | 'setup_pin' | 'confirm_pin' | 'disable_confirm' | 'change_current_pin'>('main');
  const [pinInput, setPinInput] = useState<string>('');
  const [pinConfirmInput, setPinConfirmInput] = useState<string>('');
  const [currentPinInput, setCurrentPinInput] = useState<string>('');
  const [selectedTipo, setSelectedTipo] = useState<'pin' | 'biometria' | 'ambos'>(currentTipo);
  const [selectedTimer, setSelectedTimer] = useState<'imediato' | '1min' | '5min'>(settings.tempoBloqueioAuto || 'imediato');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep('main');
      setPinInput('');
      setPinConfirmInput('');
      setCurrentPinInput('');
      setErrorMsg(null);
      setSuccessMsg(null);
      setSelectedTipo(currentTipo);
    }
  }, [isOpen, portfolioId, currentTipo]);

  if (!isOpen) return null;

  const handleStartSetup = () => {
    setPinInput('');
    setPinConfirmInput('');
    setErrorMsg(null);
    setStep('setup_pin');
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length !== 4) {
      setErrorMsg('O PIN precisa conter exatamente 4 dígitos numéricos.');
      return;
    }
    setErrorMsg(null);
    setStep('confirm_pin');
  };

  const handlePinConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinConfirmInput !== pinInput) {
      setErrorMsg('Os PINs digitados não conferem. Digite novamente.');
      return;
    }

    if (isPortfolioLevel && portfolioId) {
      setupPortfolioSecurity(portfolioId, pinInput, selectedTipo);
      setSuccessMsg(`Proteção por PIN ativada para "${targetPortfolio?.nome}"!`);
    } else {
      setupSecurity(pinInput, selectedTipo, selectedTimer);
      setSuccessMsg('Proteção geral por PIN e Biometria ativada com sucesso!');
    }

    setStep('main');
    setPinInput('');
    setPinConfirmInput('');
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const handleDisableSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPortfolioLevel && portfolioId) {
      const success = disablePortfolioSecurity(portfolioId, currentPinInput);
      if (!success) {
        setErrorMsg('PIN incorreto. Não foi possível desativar a segurança desta carteira.');
        return;
      }
      setSuccessMsg(`Bloqueio de "${targetPortfolio?.nome}" desativado.`);
    } else {
      const success = disableSecurity(currentPinInput);
      if (!success) {
        setErrorMsg('PIN incorreto. Não foi possível desativar a segurança geral.');
        return;
      }
      setSuccessMsg('Bloqueio geral de segurança desativado.');
    }

    setStep('main');
    setCurrentPinInput('');
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const handleVerifyCurrentForChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPinInput !== currentPin) {
      setErrorMsg('PIN atual incorreto.');
      return;
    }
    setErrorMsg(null);
    setCurrentPinInput('');
    setPinInput('');
    setPinConfirmInput('');
    setStep('setup_pin');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl text-slate-100 p-6 space-y-5">
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: isPortfolioLevel ? `${targetPortfolio?.cor || '#10B981'}25` : 'rgba(16, 185, 129, 0.2)',
                border: `1px solid ${isPortfolioLevel ? targetPortfolio?.cor || '#10B981' : '#10B981'}40`,
                color: isPortfolioLevel ? targetPortfolio?.cor || '#10B981' : '#10B981'
              }}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">
                {isPortfolioLevel ? `Segurança: ${targetPortfolio?.nome}` : 'Segurança e Acesso'}
              </h3>
              <p className="text-[10px] text-slate-400">
                {isPortfolioLevel ? 'Bloqueio individual desta carteira' : 'PIN de 4 dígitos e Biometria'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Success Message Banner */}
        {successMsg && (
          <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 font-semibold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Error Banner */}
        {errorMsg && (
          <div className="p-3 bg-rose-500/20 border border-rose-500/40 rounded-xl text-xs text-rose-300 font-semibold flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Step: Main View */}
        {step === 'main' && (
          <div className="space-y-4">
            {/* Status Card */}
            <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold tracking-wider uppercase text-slate-500">
                  {isPortfolioLevel ? 'PROTEÇÃO DESTA CARTEIRA' : 'STATUS GERAL'}
                </span>
                <p className="text-sm font-extrabold text-slate-100 flex items-center gap-2">
                  {currentIsActive ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Protegida por PIN</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 rounded-full bg-slate-600" />
                      <span>Livre / Desprotegida</span>
                    </>
                  )}
                </p>
              </div>

              <span
                className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                  currentIsActive
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {currentIsActive ? 'ATIVO' : 'DESATIVADO'}
              </span>
            </div>

            {/* Options if security is active */}
            {currentIsActive ? (
              <div className="space-y-3">
                {/* Method selector */}
                <div>
                  <label className="block text-[10px] font-bold tracking-wider uppercase text-slate-400 mb-2">
                    MÉTODO DE DESBLOQUEIO
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTipo('pin');
                        if (isPortfolioLevel && portfolioId) {
                          setupPortfolioSecurity(portfolioId, currentPin, 'pin');
                        } else {
                          setupSecurity(settings.pinCode || '', 'pin', settings.tempoBloqueioAuto);
                        }
                      }}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition ${
                        currentTipo === 'pin'
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                          : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <Lock className="w-4 h-4" />
                      <span>Apenas PIN</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTipo('biometria');
                        if (isPortfolioLevel && portfolioId) {
                          setupPortfolioSecurity(portfolioId, currentPin, 'biometria');
                        } else {
                          setupSecurity(settings.pinCode || '', 'biometria', settings.tempoBloqueioAuto);
                        }
                      }}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition ${
                        currentTipo === 'biometria'
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                          : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <Fingerprint className="w-4 h-4" />
                      <span>Biometria</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTipo('ambos');
                        if (isPortfolioLevel && portfolioId) {
                          setupPortfolioSecurity(portfolioId, currentPin, 'ambos');
                        } else {
                          setupSecurity(settings.pinCode || '', 'ambos', settings.tempoBloqueioAuto);
                        }
                      }}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition ${
                        currentTipo === 'ambos'
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                          : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>PIN + Bio</span>
                    </button>
                  </div>
                </div>

                {!isPortfolioLevel && (
                  <div>
                    <label className="block text-[10px] font-bold tracking-wider uppercase text-slate-400 mb-2 flex items-center gap-1.5">
                      <Timer className="w-3.5 h-3.5 text-slate-400" />
                      <span>TEMPO PARA BLOQUEIO AUTOMÁTICO</span>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'imediato', label: 'Imediato' },
                        { id: '1min', label: '1 Minuto' },
                        { id: '5min', label: '5 Minutos' }
                      ].map(t => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setSelectedTimer(t.id as any);
                            setupSecurity(settings.pinCode || '', settings.tipoSeguranca, t.id as any);
                          }}
                          className={`py-2 px-1 rounded-xl border text-[11px] font-bold transition text-center ${
                            settings.tempoBloqueioAuto === t.id
                              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                              : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:bg-slate-800'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="pt-2 space-y-2">
                  {!isPortfolioLevel && (
                    <button
                      onClick={() => {
                        onClose();
                        lockApp();
                      }}
                      className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-md shadow-emerald-500/20"
                    >
                      <Lock className="w-4 h-4 stroke-[2.5]" />
                      Bloquear Aplicativo Agora
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setErrorMsg(null);
                      setCurrentPinInput('');
                      setStep('change_current_pin');
                    }}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition"
                  >
                    <KeyRound className="w-4 h-4 text-slate-400" />
                    Alterar PIN de Acesso
                  </button>

                  <button
                    onClick={() => {
                      setErrorMsg(null);
                      setCurrentPinInput('');
                      setStep('disable_confirm');
                    }}
                    className="w-full py-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition"
                  >
                    Desativar Bloqueio
                  </button>
                </div>
              </div>
            ) : (
              /* If Security is not configured yet */
              <div className="space-y-4 pt-1">
                <p className="text-xs text-slate-300 leading-relaxed">
                  {isPortfolioLevel ? (
                    <>
                      Exija um <strong>PIN exclusivo de 4 dígitos</strong> ou <strong>biometria</strong> para abrir a carteira <strong>"{targetPortfolio?.nome}"</strong>, mantendo seus dados protegidos.
                    </>
                  ) : (
                    <>
                      Proteja a visualização do seu patrimônio e proventos exigindo um <strong>código PIN de 4 dígitos</strong> ou <strong>autenticação biométrica</strong> ao abrir o app.
                    </>
                  )}
                </p>

                <div className="space-y-2">
                  <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-start gap-2.5 text-xs text-slate-300">
                    <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Criptografia e validação local no seu dispositivo sem envio de senhas para a nuvem.</span>
                  </div>
                  <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-start gap-2.5 text-xs text-slate-300">
                    <Fingerprint className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <span>Compatível com sensor de impressão digital e reconhecimento facial.</span>
                  </div>
                </div>

                <button
                  onClick={handleStartSetup}
                  className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-500/20 active:scale-98"
                >
                  <Lock className="w-4 h-4 stroke-[3]" />
                  {isPortfolioLevel ? 'Configurar PIN da Carteira' : 'Configurar PIN e Biometria'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step: Setup PIN */}
        {step === 'setup_pin' && (
          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div className="text-center space-y-1">
              <h4 className="font-bold text-sm text-white">
                {isPortfolioLevel ? `PIN para ${targetPortfolio?.nome}` : 'Defina seu PIN de 4 dígitos'}
              </h4>
              <p className="text-xs text-slate-400">Insira 4 números fáceis de lembrar</p>
            </div>

            <div className="flex justify-center py-3">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                pattern="[0-9]*"
                value={pinInput}
                onChange={e => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="w-36 text-center tracking-[0.6em] text-2xl font-black bg-slate-950 border border-slate-700 focus:border-emerald-400 rounded-2xl py-3 text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setStep('main')}
                className="py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition"
              >
                Voltar
              </button>
              <button
                type="submit"
                disabled={pinInput.length !== 4}
                className="py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black rounded-xl text-xs transition"
              >
                Avançar
              </button>
            </div>
          </form>
        )}

        {/* Step: Confirm PIN */}
        {step === 'confirm_pin' && (
          <form onSubmit={handlePinConfirmSubmit} className="space-y-4">
            <div className="text-center space-y-1">
              <h4 className="font-bold text-sm text-white">Confirme seu PIN</h4>
              <p className="text-xs text-slate-400">Digite novamente o PIN de 4 dígitos</p>
            </div>

            <div className="flex justify-center py-3">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                pattern="[0-9]*"
                value={pinConfirmInput}
                onChange={e => setPinConfirmInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="w-36 text-center tracking-[0.6em] text-2xl font-black bg-slate-950 border border-slate-700 focus:border-emerald-400 rounded-2xl py-3 text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setStep('setup_pin')}
                className="py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition"
              >
                Corrigir PIN
              </button>
              <button
                type="submit"
                disabled={pinConfirmInput.length !== 4}
                className="py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black rounded-xl text-xs transition"
              >
                Salvar PIN
              </button>
            </div>
          </form>
        )}

        {/* Step: Verify Current PIN for change */}
        {step === 'change_current_pin' && (
          <form onSubmit={handleVerifyCurrentForChange} className="space-y-4">
            <div className="text-center space-y-1">
              <h4 className="font-bold text-sm text-white">PIN Atual</h4>
              <p className="text-xs text-slate-400">Digite seu PIN atual para continuar</p>
            </div>

            <div className="flex justify-center py-3">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                pattern="[0-9]*"
                value={currentPinInput}
                onChange={e => setCurrentPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="w-36 text-center tracking-[0.6em] text-2xl font-black bg-slate-950 border border-slate-700 focus:border-emerald-400 rounded-2xl py-3 text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setStep('main')}
                className="py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={currentPinInput.length !== 4}
                className="py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black rounded-xl text-xs transition"
              >
                Confirmar
              </button>
            </div>
          </form>
        )}

        {/* Step: Disable Confirmation */}
        {step === 'disable_confirm' && (
          <form onSubmit={handleDisableSecurity} className="space-y-4">
            <div className="text-center space-y-1">
              <h4 className="font-bold text-sm text-white">Confirmar Desativação</h4>
              <p className="text-xs text-slate-400">Digite seu PIN atual para desativar</p>
            </div>

            <div className="flex justify-center py-3">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                pattern="[0-9]*"
                value={currentPinInput}
                onChange={e => setCurrentPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="w-36 text-center tracking-[0.6em] text-2xl font-black bg-slate-950 border border-slate-700 focus:border-rose-400 rounded-2xl py-3 text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setStep('main')}
                className="py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition"
              >
                Voltar
              </button>
              <button
                type="submit"
                disabled={currentPinInput.length !== 4}
                className="py-2.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition"
              >
                Desativar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
