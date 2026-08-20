import React, { useState, useEffect } from 'react';
import { Lock, Fingerprint, Delete, AlertCircle, X, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PortfolioUnlockModal: React.FC = () => {
  const {
    portfolioSecurityChallenge,
    setPortfolioSecurityChallenge,
    unlockPortfolio,
    triggerBiometricUnlockPortfolio
  } = useApp();

  const [enteredPin, setEnteredPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [isBiometricAuthenticating, setIsBiometricAuthenticating] = useState<boolean>(false);

  useEffect(() => {
    if (portfolioSecurityChallenge) {
      setEnteredPin('');
      setErrorMsg(null);
      const tipo = portfolioSecurityChallenge.settings?.tipoSeguranca || 'ambos';
      if (tipo === 'biometria' || tipo === 'ambos') {
        const timer = setTimeout(() => {
          handleBiometricAuth();
        }, 300);
        return () => clearTimeout(timer);
      }
    }
  }, [portfolioSecurityChallenge]);

  if (!portfolioSecurityChallenge) return null;

  const handleKeyPress = (digit: string) => {
    if (enteredPin.length < 4) {
      const newPin = enteredPin + digit;
      setEnteredPin(newPin);
      setErrorMsg(null);

      if (newPin.length === 4) {
        setTimeout(() => {
          const success = unlockPortfolio(portfolioSecurityChallenge.id, newPin);
          if (!success) {
            setIsShaking(true);
            setErrorMsg('PIN incorreto para esta carteira.');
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
    if (!portfolioSecurityChallenge) return;
    setIsBiometricAuthenticating(true);
    setErrorMsg(null);
    try {
      const success = await triggerBiometricUnlockPortfolio(portfolioSecurityChallenge.id);
      if (!success) {
        setErrorMsg('Biometria não reconhecida. Digite o PIN da carteira.');
      }
    } catch {
      setErrorMsg('Falha na autenticação biométrica.');
    } finally {
      setIsBiometricAuthenticating(false);
    }
  };

  const tipo = portfolioSecurityChallenge.settings?.tipoSeguranca || 'ambos';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xs overflow-hidden shadow-2xl text-slate-100 p-6 flex flex-col items-center">
        {/* Header Close */}
        <div className="w-full flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: portfolioSecurityChallenge.cor || '#10B981' }}
            />
            <span className="text-xs font-bold text-slate-300 truncate max-w-[170px]">
              {portfolioSecurityChallenge.nome}
            </span>
          </div>
          <button
            onClick={() => setPortfolioSecurityChallenge(null)}
            className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Lock Icon */}
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3 shadow-lg"
          style={{
            backgroundColor: `${portfolioSecurityChallenge.cor || '#10B981'}20`,
            border: `1px solid ${portfolioSecurityChallenge.cor || '#10B981'}40`
          }}
        >
          <Lock className="w-7 h-7" style={{ color: portfolioSecurityChallenge.cor || '#10B981' }} />
        </div>

        <h3 className="text-base font-bold text-white text-center">Carteira Protegida</h3>
        <p className="text-[11px] text-slate-400 text-center mt-0.5">
          {tipo === 'biometria'
            ? 'Autentique com biometria ou insira o PIN'
            : 'Insira o PIN de 4 dígitos desta carteira'}
        </p>

        {/* PIN Indicator Dots */}
        <div className={`flex items-center gap-3.5 my-5 transition-transform ${isShaking ? 'animate-bounce text-rose-400' : ''}`}>
          {[0, 1, 2, 3].map(index => {
            const isFilled = index < enteredPin.length;
            return (
              <div
                key={index}
                className={`w-3.5 h-3.5 rounded-full transition-all duration-200 border ${
                  isFilled
                    ? 'bg-emerald-400 border-emerald-400 scale-110 shadow-sm shadow-emerald-400/50'
                    : 'bg-slate-950 border-slate-700'
                }`}
              />
            );
          })}
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="mb-3 px-3 py-1.5 bg-rose-500/20 border border-rose-500/30 rounded-xl text-[11px] text-rose-300 flex items-center gap-1.5 animate-in fade-in text-center">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2.5 w-full max-w-[240px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button
              key={num}
              onClick={() => handleKeyPress(num)}
              className="h-12 rounded-xl bg-slate-800/80 hover:bg-slate-700 active:bg-emerald-600/30 text-white font-bold text-lg transition flex items-center justify-center border border-slate-700/50"
            >
              {num}
            </button>
          ))}

          {/* Biometric trigger */}
          {(tipo === 'biometria' || tipo === 'ambos') ? (
            <button
              onClick={handleBiometricAuth}
              disabled={isBiometricAuthenticating}
              className="h-12 rounded-xl bg-slate-800/50 hover:bg-slate-700 text-emerald-400 transition flex items-center justify-center border border-slate-700/50 disabled:opacity-50"
              title="Autenticar por Biometria"
            >
              <Fingerprint className={`w-6 h-6 ${isBiometricAuthenticating ? 'animate-pulse' : ''}`} />
            </button>
          ) : (
            <div className="h-12" />
          )}

          <button
            onClick={() => handleKeyPress('0')}
            className="h-12 rounded-xl bg-slate-800/80 hover:bg-slate-700 active:bg-emerald-600/30 text-white font-bold text-lg transition flex items-center justify-center border border-slate-700/50"
          >
            0
          </button>

          <button
            onClick={handleDelete}
            className="h-12 rounded-xl bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-white transition flex items-center justify-center border border-slate-700/50"
            title="Apagar dígito"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
