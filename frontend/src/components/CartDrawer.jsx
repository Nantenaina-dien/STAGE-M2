import React, { useState } from 'react';
import { X, Trash2, CreditCard, ChevronRight, Phone, MapPin, User } from 'lucide-react';

export default function CartDrawer({ 
  isOpen, 
  onClose, 
  cartItems, 
  updateQuantity, 
  removeFromCart, 
  user, 
  onCheckout,
  onOpenAuthModal
}) {
  const [address, setAddress] = useState('');
  const [operator, setOperator] = useState('Mvola');
  const [phone, setPhone] = useState('');
  const [checkoutStep, setCheckoutStep] = useState('cart'); // 'cart' or 'checkout'

  const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckoutClick = () => {
    if (!user) {
      onOpenAuthModal();
      return;
    }
    setCheckoutStep('checkout');
  };

  const handleSubmitOrder = (e) => {
    e.preventDefault();
    if (!address || !phone) {
      alert('Veuillez remplir toutes les informations de livraison.');
      return;
    }
    
    // Transmettre au parent pour lancer la simulation de paiement
    onCheckout({
      address,
      paymentMethod: operator,
      operatorNumber: phone,
      totalPrice
    });
    
    // Reset local steps
    setCheckoutStep('cart');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Background Overlay */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity"
      />

      {/* Cart Slider */}
      <div className="fixed top-0 right-0 h-full w-full sm:w-[480px] bg-white dark:bg-[#0d1423] shadow-2xl border-l border-gray-200 dark:border-white/5 z-50 flex flex-col transition-all duration-300">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-white/5 flex justify-between items-center bg-gray-50 dark:bg-white/[0.02]">
          <h3 className="font-display font-bold text-xl text-gray-800 dark:text-white">
            {checkoutStep === 'cart' ? 'Mon Panier' : 'Informations de Paiement'}
          </h3>
          <button 
            onClick={onClose} 
            className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 hover:text-gray-800 dark:hover:text-white flex items-center justify-center transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {checkoutStep === 'cart' ? (
            // --- CART STEP ---
            cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center gap-4">
                <div className="w-16 h-16 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-2">
                  <Trash2 size={28} />
                </div>
                <h4 className="font-display font-semibold text-lg text-gray-700 dark:text-gray-300">Votre panier est vide</h4>
                <p className="text-sm text-gray-400 max-w-[250px]">
                  Explorez notre boutique et ajoutez des produits pour commencer.
                </p>
                <button 
                  onClick={onClose}
                  className="mt-2 btn btn-primary text-xs font-semibold"
                >
                  Continuer les achats
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {cartItems.map((item) => (
                  <div 
                    key={item.id}
                    className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/5"
                  >
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-16 h-16 rounded-lg object-cover bg-gray-200"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm truncate text-gray-800 dark:text-white">{item.name}</h4>
                      <p className="text-xs text-gray-400 dark:text-gray-400 mt-0.5">{item.price.toLocaleString()} MGA</p>
                      
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 mt-2">
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 dark:bg-white/5 dark:hover:bg-white/10 flex items-center justify-center text-xs font-bold transition-all text-gray-800 dark:text-white"
                        >
                          -
                        </button>
                        <span className="text-xs font-semibold w-6 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 dark:bg-white/5 dark:hover:bg-white/10 flex items-center justify-center text-xs font-bold transition-all text-gray-800 dark:text-white"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    
                    {/* Delete */}
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="w-8 h-8 rounded-lg text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-all"
                      title="Supprimer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )
          ) : (
            // --- CHECKOUT STEP ---
            <form onSubmit={handleSubmitOrder} className="flex flex-col gap-5">
              <div className="p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/10 text-xs text-cyan-400 mb-2">
                Paiement Mobile Money sécurisé par MIRAY. Votre commande sera traitée immédiatement après confirmation.
              </div>
              
              {/* Client Info */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400">Client connecté</label>
                <div className="flex items-center gap-2 p-3 bg-gray-100 dark:bg-white/5 rounded-xl text-sm font-semibold">
                  <User size={16} className="text-cyan-400" />
                  <span>{user?.name} ({user?.email})</span>
                </div>
              </div>

              {/* Address input */}
              <div className="flex flex-col gap-2">
                <label htmlFor="checkout-address" className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                  Adresse complète de livraison
                </label>
                <div className="relative flex items-center">
                  <MapPin size={16} className="absolute left-3 text-gray-400" />
                  <input
                    type="text"
                    id="checkout-address"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="ex: Lot II Y 45 bis Analamahitsy, Antananarivo"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 text-sm focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                  />
                </div>
              </div>

              {/* Operator select */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400">Opérateur Mobile Money</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { name: 'Mvola', color: 'border-yellow-500 text-yellow-500 bg-yellow-500/5', logoBg: 'bg-yellow-500' },
                    { name: 'Orange Money', color: 'border-orange-500 text-orange-500 bg-orange-500/5', logoBg: 'bg-orange-500' },
                    { name: 'Airtel Money', color: 'border-red-500 text-red-500 bg-red-500/5', logoBg: 'bg-red-500' }
                  ].map((op) => (
                    <button
                      key={op.name}
                      type="button"
                      onClick={() => setOperator(op.name)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                        operator === op.name 
                          ? `${op.color} scale-105 shadow-md` 
                          : 'border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/10'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full ${op.logoBg} text-white font-extrabold flex items-center justify-center text-xs mb-1`}>
                        {op.name[0]}
                      </div>
                      <span className="text-xs font-bold">{op.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Phone number input */}
              <div className="flex flex-col gap-2">
                <label htmlFor="checkout-phone" className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                  Numéro de téléphone {operator}
                </label>
                <div className="relative flex items-center">
                  <Phone size={16} className="absolute left-3 text-gray-400" />
                  <input
                    type="tel"
                    id="checkout-phone"
                    required
                    pattern="[0-9]{10}"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="ex: 0341122233 (10 chiffres)"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 text-sm focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setCheckoutStep('cart')}
                  className="flex-1 py-3 border border-gray-200 dark:border-white/5 hover:bg-gray-100 dark:hover:bg-white/5 text-sm font-semibold rounded-xl transition-all"
                >
                  Retour
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white text-sm font-semibold rounded-xl shadow-lg shadow-cyan-500/10 transition-all flex items-center justify-center gap-2"
                >
                  <CreditCard size={16} />
                  Payer {totalPrice.toLocaleString()} Ar
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {checkoutStep === 'cart' && cartItems.length > 0 && (
          <div className="p-6 border-t border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-white/[0.01]">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Sous-total :</span>
              <span className="font-display font-extrabold text-xl text-gray-800 dark:text-white">
                {totalPrice.toLocaleString()} MGA
              </span>
            </div>
            
            <button 
              onClick={handleCheckoutClick}
              className="w-full py-4 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/10 active:scale-98 transition-all flex items-center justify-center gap-2"
            >
              <span>Passer la commande</span>
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
