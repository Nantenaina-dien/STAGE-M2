import React, { useState, useEffect } from 'react';
import { Phone, Wifi, Battery, AlertTriangle, ShieldCheck, CheckCircle2, MessageSquare, Loader } from 'lucide-react';

export default function MobileMoneySim({ 
  isOpen, 
  onClose, 
  paymentInfo, // { address, paymentMethod (Mvola/Orange/Airtel), operatorNumber, totalPrice }
  onPaymentSuccess
}) {
  const { paymentMethod, operatorNumber, totalPrice } = paymentInfo || {};
  const [step, setStep] = useState('push-notification'); // 'push-notification', 'pin-prompt', 'processing', 'success-sms'
  const [pin, setPin] = useState('');
  const [shake, setShake] = useState(false);
  const [txId, setTxId] = useState('');

  // Configurer les thèmes par opérateur
  const opConfig = {
    Mvola: {
      color: 'bg-yellow-500',
      text: 'text-yellow-500',
      border: 'border-yellow-500',
      lightBg: 'bg-yellow-50',
      darkText: 'text-yellow-600',
      logoChar: 'M',
      signal: 'Telma'
    },
    'Orange Money': {
      color: 'bg-orange-500',
      text: 'text-orange-500',
      border: 'border-orange-500',
      lightBg: 'bg-orange-50',
      darkText: 'text-orange-600',
      logoChar: 'O',
      signal: 'Orange'
    },
    'Airtel Money': {
      color: 'bg-red-600',
      text: 'text-red-600',
      border: 'border-red-600',
      lightBg: 'bg-red-50',
      darkText: 'text-red-700',
      logoChar: 'A',
      signal: 'Airtel'
    }
  }[paymentMethod] || {
    color: 'bg-cyan-500',
    text: 'text-cyan-500',
    border: 'border-cyan-500',
    lightBg: 'bg-cyan-50',
    darkText: 'text-cyan-600',
    logoChar: 'P',
    signal: 'MIRAY'
  };

  useEffect(() => {
    if (isOpen) {
      setStep('push-notification');
      setPin('');
      setTxId(`TX-${Math.floor(100000 + Math.random() * 900000)}`);
    }
  }, [isOpen]);

  const handleKeypadPress = (val) => {
    if (step !== 'pin-prompt') return;
    
    if (val === 'clear') {
      setPin('');
    } else if (val === 'back') {
      setPin(prev => prev.slice(0, -1));
    } else {
      if (pin.length < 4) {
        setPin(prev => prev + val);
      }
    }
  };

  const handleConfirmPin = () => {
    if (pin.length !== 4) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    
    setStep('processing');
    
    // Simuler le délai réseau de 2 secondes
    setTimeout(() => {
      setStep('success-sms');
    }, 2000);
  };

  const handleClose = () => {
    if (step === 'success-sms') {
      onPaymentSuccess(txId);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      {/* Smartphone Wrapper */}
      <div className="relative w-[340px] h-[640px] bg-[#0c0f19] rounded-[48px] border-[10px] border-gray-800 shadow-[0_0_50px_rgba(0,242,254,0.15)] flex flex-col overflow-hidden">
        
        {/* Phone Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-6 bg-gray-800 rounded-b-2xl z-30 flex items-center justify-center">
          <div className="w-12 h-1 bg-black/60 rounded-full mb-1"></div>
        </div>

        {/* Phone Screen Content */}
        <div className="flex-1 flex flex-col bg-gray-950 text-white font-sans overflow-hidden select-none">
          
          {/* Status Bar */}
          <div className="h-10 px-6 pt-3 flex justify-between items-center text-[11px] font-bold text-gray-400 z-20">
            <span>10:54</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] mr-1">{opConfig.signal}</span>
              <Wifi size={10} />
              <Battery size={12} className="rotate-0" />
            </div>
          </div>

          {/* Screen Content Wrapper */}
          <div className="flex-1 flex flex-col p-5 relative overflow-y-auto">
            
            {/* 1. PUSH NOTIFICATION OVERLAY */}
            {step === 'push-notification' && (
              <div className="flex-1 flex flex-col justify-between py-6">
                {/* Simulated Notification Toast */}
                <div 
                  onClick={() => setStep('pin-prompt')}
                  className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 shadow-lg animate-bounce cursor-pointer hover:bg-white/15 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full ${opConfig.color} flex items-center justify-center font-bold text-white`}>
                      {opConfig.logoChar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-xs">{paymentMethod}</span>
                        <span className="text-[10px] text-gray-400">Maintenant</span>
                      </div>
                      <p className="text-xs text-gray-200 mt-1 line-clamp-2">
                        Paiement de {totalPrice?.toLocaleString()} Ar demandé par MIRAY Market. Touchez pour confirmer.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="text-center px-4 flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-4">
                    <Phone size={28} className="animate-pulse" />
                  </div>
                  <h4 className="font-semibold text-sm text-gray-400">Paiement en attente...</h4>
                  <p className="text-xs text-gray-500 mt-2">
                    Une notification push a été envoyée sur votre téléphone {operatorNumber}. Cliquez dessus pour valider la transaction.
                  </p>
                </div>

                <button 
                  onClick={onClose}
                  className="w-full py-2.5 rounded-xl border border-gray-800 text-xs font-semibold text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                >
                  Annuler
                </button>
              </div>
            )}

            {/* 2. PIN CODE PROMPT */}
            {step === 'pin-prompt' && (
              <div className="flex-1 flex flex-col justify-between">
                
                {/* Prompt Info */}
                <div className={`text-center py-4 px-2 rounded-2xl ${opConfig.lightBg} border-2 ${opConfig.border} text-gray-800 flex flex-col items-center`}>
                  <div className={`w-10 h-10 rounded-full ${opConfig.color} text-white font-extrabold flex items-center justify-center text-sm mb-2 shadow`}>
                    {opConfig.logoChar}
                  </div>
                  <h5 className="font-bold text-sm tracking-tight text-gray-900">{paymentMethod} Confirm</h5>
                  <p className="text-[11px] text-gray-500 mt-0.5">MIRAY MARKET</p>
                  <div className="my-2 border-t border-gray-200 w-full"></div>
                  <p className="text-xs font-bold">Montant : {totalPrice?.toLocaleString()} Ar</p>
                  <p className="text-[10px] text-gray-500 mt-1">Saisissez votre code PIN secret :</p>

                  {/* PIN dots display */}
                  <div className={`flex justify-center gap-3 my-4 ${shake ? 'animate-shake' : ''}`}>
                    {[0, 1, 2, 3].map((i) => (
                      <div 
                        key={i}
                        className={`w-3.5 h-3.5 rounded-full border border-gray-400 transition-all ${
                          pin.length > i ? `${opConfig.color} scale-110` : 'bg-transparent'
                        }`}
                      ></div>
                    ))}
                  </div>
                </div>

                {/* Keypad */}
                <div className="grid grid-cols-3 gap-2 mt-4">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleKeypadPress(num)}
                      className="h-12 rounded-xl bg-white/5 hover:bg-white/10 active:scale-95 text-lg font-bold transition-all"
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleKeypadPress('clear')}
                    className="h-12 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 active:scale-95 transition-all"
                  >
                    Effacer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleKeypadPress(0)}
                    className="h-12 rounded-xl bg-white/5 hover:bg-white/10 active:scale-95 text-lg font-bold transition-all"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={() => handleKeypadPress('back')}
                    className="h-12 rounded-xl text-xs font-semibold text-gray-400 hover:bg-white/5 active:scale-95 transition-all"
                  >
                    Retour
                  </button>
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={onClose}
                    className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-xs font-bold rounded-xl transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleConfirmPin}
                    disabled={pin.length !== 4}
                    className={`flex-1 py-3 ${opConfig.color} hover:opacity-90 disabled:opacity-50 text-xs font-bold rounded-xl shadow-lg transition-all text-white`}
                  >
                    Valider
                  </button>
                </div>
              </div>
            )}

            {/* 3. PROCESSING LOADER */}
            {step === 'processing' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
                <Loader className="w-10 h-10 text-cyan-400 animate-spin" />
                <h4 className="font-semibold text-sm text-gray-200 mt-2">Traitement en cours...</h4>
                <p className="text-xs text-gray-400 max-w-[200px]">
                  Envoi de la confirmation sécurisée à votre banque. Veuillez patienter.
                </p>
              </div>
            )}

            {/* 4. SUCCESS SMS SCREEN */}
            {step === 'success-sms' && (
              <div className="flex-1 flex flex-col justify-between py-2">
                <div className="flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3 animate-bounce">
                    <CheckCircle2 size={24} />
                  </div>
                  <h4 className="font-bold text-sm text-emerald-400">Transaction Réussie !</h4>
                </div>

                {/* Simulated SMS Container */}
                <div className="my-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 text-[10px] text-gray-500 mb-2 font-bold">
                    <MessageSquare size={12} />
                    <span>SMS de {paymentMethod} (Info)</span>
                  </div>
                  <p className="text-xs text-gray-200 leading-relaxed font-mono">
                    Réf: {txId}. Paiement effectué de {totalPrice?.toLocaleString()} Ar à MIRAY MARKET le {new Date().toLocaleDateString()}. Solde rest. : {(500000).toLocaleString()} Ar. Code PIN OK.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-[11px] text-emerald-400 text-center">
                  Votre commande a été enregistrée et payée. Le stock a été déduit en temps réel.
                </div>

                <button
                  onClick={handleClose}
                  className="w-full mt-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 text-xs font-bold rounded-xl transition-all text-white shadow-lg shadow-emerald-500/10"
                >
                  Fermer & Terminer
                </button>
              </div>
            )}

          </div>

          {/* Home Bar */}
          <div className="h-6 flex justify-center items-center pb-2 z-20">
            <div className="w-24 h-1.5 bg-gray-800 rounded-full"></div>
          </div>
        </div>
      </div>
      
      {/* Styles for shake animation inline */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          75% { transform: translateX(6px); }
        }
        .animate-shake {
          animation: shake 0.2s ease-in-out 2;
        }
      `}</style>
    </div>
  );
}
