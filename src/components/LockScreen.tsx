import React, { useState, useEffect } from 'react';
import { Shield, Lock, Fingerprint, Delete, CheckCircle2, AlertCircle, Sparkles, KeyRound } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LockScreen: React.FC = () => {
  const { settings, unlockApp, triggerBiometricUnlock, isAppLocked } = useApp();
  const [enteredPin, setEnteredPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [isBiometricAuthenticating, setIsBiometricAuthenticating] = useState<boolean>(false);
  const [showForgotModal, setShowForgotModal] = useState<boolean>(false);
  const { resetAllData } = useApp();

  // Auto trigger biometrics when lock screen mounts if enabled
  useEffect(() => {
    if (isAppLocked && (settings.tipoSeguranca === 'biometria' || settings.tipoSeguranca === 'ambos')) {
      const timer = setTimeout(() => {
        handleBiometricAuth();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isAppLocked, settings.tipoSeguranca]);

  const handleKeyPress = (digit: string) => {
    if (enteredPin.length < 4) {
      const newPin = enteredPin + digit;
      setEnteredPin(newPin);
      setErrorMsg(null);

      if (newPin.length === 4) {
        // Evaluate PIN
        setTimeout(() => {
          const success = unlockApp(newPin);
          if (!success) {
            setIsShaking(true);
            setErrorMsg('PIN incorreto. Tente novamente.');
            setTimeout(() => {
              setIsShaking(false);
              setEnteredPin('');
            }, 600);
          } else {
            setEnteredPin('');
          }
        }, 150);
      }
    }
  };

  const handleDelete = () => {
    setEnteredPin(prev => prev.slice(0, -1));
    setErrorMsg(null);
  };

  const handleBiometricAuth = async () => {
    setIsBiometricAuthenticating(true);
    setErrorMsg(null);
    try {
      const success = await triggerBiometricUnlock();
      if (!success) {
        setErrorMsg('Biometria não reconhecida. Insira seu PIN.');
      }
    } catch {
      setErrorMsg('Falha ao autenticar por biometria.');
    } finally {
      setIsBiometricAuthenticating(false);
    }
  };

  if (!isAppLocked) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-[#0B0F19] flex flex-col justify-between px-6 py-10 select-none animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col items-center mt-6">
        <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-emerald-500/30 flex items-center justify-center shadow-lg shadow-emerald-500/10 mb-4">
          {settings.tipoSeguranca === 'biometria' ? (
            <Fingerprint className="w-8 h-8 text-emerald-400 animate-pulse" />
          ) : (
            <Lock className="w-8 h-8 text-emerald-400" />
          )}
        </div>

        <h1 className="text-xl font-bold text-slate-100 tracking-wide">FII Proventos</h1>
        <p className="text-xs text-slate-400 mt-1">
          {settings.tipoSeguranca === 'biometria'
            ? 'Autentique com biometria ou insira seu PIN'
            : 'Digite seu PIN de segurança de 4 dígitos'}
        </p>

        {/* PIN Indicator Dots */}
        <div className={`flex items-center gap-4 mt-8 transition-transform ${isShaking ? 'animate-bounce text-rose-400' : ''}`}>
          {[0, 1, 2, 3].map(index => {
            const isFilled = index < enteredPin.length;
            return (
              <div
                key={index}
                className={`w-4 h-4 rounded-full transition-all duration-200 border ${
                  isFilled
                    ? 'bg-emerald-400 border-emerald-400 scale-110 shadow-sm shadow-emerald-400/50'
                    : 'bg-slate-900 border-slate-700'
                }`}
              />
            );
          })}
        </div>

        {/* Error message */}
        {errorMsg ? (
          <p className="text-xs text-rose-400 font-medium mt-4 flex items-center gap-1.5 animate-in fade-in">
            <AlertCircle className="w-3.5 h-3.5" />
            {errorMsg}
          </p>
        ) : (
          <div className="h-5 mt-4" />
        )}
      </div>

      {/* Numeric Keypad */}
      <div className="w-full max-w-xs mx-auto mb-6">
        <div className="grid grid-cols-3 gap-y-4 gap-x-6 text-center">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button
              key={num}
              type="button"
              onClick={() => handleKeyPress(num)}
              className="w-16 h-16 mx-auto rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-800/80 active:bg-emerald-500/20 active:border-emerald-500/40 text-2xl font-bold text-slate-100 flex items-center justify-center transition shadow-sm active:scale-95 cursor-pointer"
            >
              {num}
            </button>
          ))}

          {/* Bottom Row: Biometrics or Empty, 0, Backspace */}
          {settings.tipoSeguranca !== 'pin' ? (
            <button
              type="button"
              onClick={handleBiometricAuth}
              disabled={isBiometricAuthenticating}
              className="w-16 h-16 mx-auto rounded-full bg-slate-900/80 hover:bg-emerald-500/10 border border-slate-800 active:scale-95 text-emerald-400 flex items-center justify-center transition"
              title="Desbloquear com Biometria"
            >
              <Fingerprint className={`w-7 h-7 ${isBiometricAuthenticating ? 'animate-spin' : ''}`} />
            </button>
          ) : (
            <div className="w-16 h-16" />
          )}

          <button
            type="button"
            onClick={() => handleKeyPress('0')}
            className="w-16 h-16 mx-auto rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-800/80 active:bg-emerald-500/20 active:border-emerald-500/40 text-2xl font-bold text-slate-100 flex items-center justify-center transition shadow-sm active:scale-95 cursor-pointer"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={enteredPin.length === 0}
            className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center transition active:scale-95 ${
              enteredPin.length > 0
                ? 'text-slate-300 hover:text-white bg-slate-900/50 hover:bg-slate-800 border border-slate-800/80'
                : 'text-slate-700 pointer-events-none'
            }`}
            title="Apagar dígito"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>

        {/* Biometrics Action Button if enabled */}
        {settings.tipoSeguranca !== 'pin' && (
          <button
            onClick={handleBiometricAuth}
            className="w-full mt-6 py-2.5 px-4 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
          >
            <Fingerprint className="w-4 h-4" />
            <span>Usar Biometria / Face ID</span>
          </button>
        )}

        {/* Forgot PIN / Recovery Option */}
        <div className="text-center mt-6">
          <button
            onClick={() => setShowForgotModal(true)}
            className="text-[11px] text-slate-500 hover:text-slate-300 transition underline underline-offset-4"
          >
            Esqueceu o PIN de acesso?
          </button>
        </div>
      </div>

      {/* Forgot PIN Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-xs text-slate-100 space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
              <KeyRound className="w-5 h-5" />
            </div>

            <div className="text-center">
              <h3 className="text-base font-bold text-white">Recuperação de Acesso</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Por motivos de segurança e criptografia local, se você esqueceu seu PIN, você pode redefinir o aplicativo para zerar o bloqueio.
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => {
                  resetAllData();
                  setShowForgotModal(false);
                }}
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition"
              >
                Redefinir Dados e Desbloquear
              </button>

              <button
                onClick={() => setShowForgotModal(false)}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs transition"
              >
                Voltar e Tentar Novamente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
