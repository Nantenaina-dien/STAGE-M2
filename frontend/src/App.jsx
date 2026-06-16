import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import MobileMoneySim from './components/MobileMoneySim';
import Shop from './pages/Shop';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import AdminProducts from './pages/AdminProducts';
import AdminOrders from './pages/AdminOrders';
import { api } from './utils/api';
import { X, Mail, Lock, User, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';

export default function App() {
  // Navigation & UI state
  const [currentTab, setCurrentTab] = useState('shop'); // 'shop', 'profile', 'admin-dashboard', 'admin-products', 'admin-orders'
  const [theme, setTheme] = useState('dark'); // 'dark' or 'light'
  
  // Auth state
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState('login'); // 'login' or 'signup'
  
  // Auth Form inputs
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Cart state
  const [cart, setCart] = useState([]);
  const [showCartDrawer, setShowCartDrawer] = useState(false);

  // Mobile Money Simulator state
  const [showMmModal, setShowMmModal] = useState(false);
  const [pendingPaymentInfo, setPendingPaymentInfo] = useState(null);

  // Toast notifications state
  const [toasts, setToasts] = useState([]);

  // Toast helper
  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  // Sync user and cart on mount
  useEffect(() => {
    // Session
    const storedUser = localStorage.getItem('miray_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    
    // Cart
    const storedCart = localStorage.getItem('miray_cart');
    if (storedCart) {
      setCart(JSON.parse(storedCart));
    }

    // Apply dark class by default
    document.documentElement.classList.add('dark');
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (nextTheme === 'light') {
      document.documentElement.classList.remove('dark');
      document.body.classList.add('light');
    } else {
      document.documentElement.classList.add('dark');
      document.body.classList.remove('light');
    }
  };

  // Cart operations
  const addToCart = (product) => {
    if (product.stock === 0) {
      addToast('Ce produit est en rupture de stock.', 'error');
      return;
    }

    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === product.id);
      let newCart;
      
      if (existing) {
        if (existing.quantity >= product.stock) {
          addToast(`Limite de stock atteinte pour cet article. (${product.stock} max)`, 'warning');
          return prevCart;
        }
        newCart = prevCart.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      } else {
        newCart = [...prevCart, { 
          id: product.id, 
          name: product.name, 
          price: product.price, 
          quantity: 1, 
          image: product.image 
        }];
      }
      
      localStorage.setItem('miray_cart', JSON.stringify(newCart));
      addToast(`${product.name} ajouté au panier !`, 'success');
      return newCart;
    });
  };

  const updateCartQuantity = (productId, qty) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }

    // Valider contre le stock courant du produit
    api.products.getAll().then(products => {
      const prod = products.find(p => p.id === productId);
      if (prod && qty > prod.stock) {
        addToast(`Limite de stock atteinte. (${prod.stock} max)`, 'warning');
        return;
      }

      setCart(prev => {
        const newCart = prev.map(item => 
          item.id === productId ? { ...item, quantity: qty } : item
        );
        localStorage.setItem('miray_cart', JSON.stringify(newCart));
        return newCart;
      });
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => {
      const newCart = prev.filter(item => item.id !== productId);
      localStorage.setItem('miray_cart', JSON.stringify(newCart));
      addToast('Article retiré du panier.', 'info');
      return newCart;
    });
  };

  // Auth Operations
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (authTab === 'login') {
        const loggedUser = await api.auth.login(authEmail, authPassword);
        setUser(loggedUser);
        localStorage.setItem('miray_user', JSON.stringify(loggedUser));
        setShowAuthModal(false);
        addToast(`Ravi de vous revoir, ${loggedUser.name} !`, 'success');
      } else {
        const registered = await api.auth.register(authName, authEmail, authPassword);
        setUser(registered);
        localStorage.setItem('miray_user', JSON.stringify(registered));
        setShowAuthModal(false);
        addToast(`Compte créé ! Bienvenue ${registered.name}.`, 'success');
      }
      // Reset inputs
      setAuthName('');
      setAuthEmail('');
      setAuthPassword('');
    } catch (err) {
      setAuthError(err.message || 'Une erreur est survenue.');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('miray_user');
    setCurrentTab('shop');
    addToast('Vous êtes maintenant déconnecté.', 'info');
  };

  // Order Placement
  const handleCheckoutInit = (checkoutData) => {
    // checkoutData: { address, paymentMethod, operatorNumber, totalPrice }
    setPendingPaymentInfo({
      ...checkoutData,
      userName: user.name,
      userId: user.id,
      items: cart.map(item => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      }))
    });
    
    setShowMmModal(true);
  };

  const handlePaymentSuccess = async (txId) => {
    if (!pendingPaymentInfo) return;
    try {
      // 1. Créer la commande en base de données
      const orderPayload = {
        userId: pendingPaymentInfo.userId,
        userName: pendingPaymentInfo.userName,
        items: pendingPaymentInfo.items,
        total: pendingPaymentInfo.totalPrice,
        paymentMethod: pendingPaymentInfo.paymentMethod,
        operatorNumber: pendingPaymentInfo.operatorNumber,
        address: pendingPaymentInfo.address
      };
      
      const createdOrder = await api.orders.create(orderPayload);
      
      // 2. Mettre à jour immédiatement le statut de la commande en "Payé" (car simulé avec succès)
      await api.orders.updateStatus(createdOrder.id, 'paid');
      
      // 3. Vider le panier
      setCart([]);
      localStorage.removeItem('miray_cart');
      
      // 4. Rediriger vers l'historique
      setCurrentTab('profile');
      addToast(`Commande ${createdOrder.id} validée et payée avec succès !`, 'success');
      
    } catch (err) {
      console.error(err);
      addToast("Erreur lors de l'enregistrement de votre commande.", 'error');
    } finally {
      setPendingPaymentInfo(null);
    }
  };

  // Rendu de la vue active
  const renderTabContent = () => {
    switch (currentTab) {
      case 'shop':
        return <Shop addToCart={addToCart} onOpenAuthModal={() => { setAuthTab('login'); setShowAuthModal(true); }} />;
      case 'profile':
        return <Profile user={user} />;
      case 'admin-dashboard':
        return <Dashboard setCurrentTab={setCurrentTab} />;
      case 'admin-products':
        return <AdminProducts />;
      case 'admin-orders':
        return <AdminOrders />;
      default:
        return <Shop addToCart={addToCart} onOpenAuthModal={() => { setAuthTab('login'); setShowAuthModal(true); }} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#080c14] text-gray-800 dark:text-gray-100 transition-colors duration-300">
      
      {/* Dynamic Header */}
      <Navbar 
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        user={user}
        onLogout={handleLogout}
        onOpenAuthModal={() => { setAuthTab('login'); setShowAuthModal(true); }}
        onOpenCart={() => setShowCartDrawer(true)}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      {/* Admin sub-menu bar (Visible only if current tab is an admin tab) */}
      {currentTab.startsWith('admin') && (
        <div className="mt-20 border-b border-gray-200 dark:border-white/5 bg-white dark:bg-[#0b101c] py-3 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-6 flex gap-6 text-sm font-semibold">
            <button
              onClick={() => setCurrentTab('admin-dashboard')}
              className={`pb-1 border-b-2 transition-all ${
                currentTab === 'admin-dashboard' 
                  ? 'border-cyan-400 text-cyan-400' 
                  : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Tableau de bord
            </button>
            <button
              onClick={() => setCurrentTab('admin-products')}
              className={`pb-1 border-b-2 transition-all ${
                currentTab === 'admin-products' 
                  ? 'border-cyan-400 text-cyan-400' 
                  : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Produits & Stocks
            </button>
            <button
              onClick={() => setCurrentTab('admin-orders')}
              className={`pb-1 border-b-2 transition-all ${
                currentTab === 'admin-orders' 
                  ? 'border-cyan-400 text-cyan-400' 
                  : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Commandes & Ventes
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className={`flex-1 ${currentTab.startsWith('admin') ? 'pt-6' : 'pt-24'} pb-16`}>
        {renderTabContent()}
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-gray-200 dark:border-white/5 bg-white dark:bg-[#0d1423]/80 text-gray-500 dark:text-gray-400 text-sm transition-colors duration-300 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>&copy; 2026 <strong>MIRAY Market</strong>. Système de gestion de stock & ventes.</p>
          <div className="flex gap-4 items-center text-xs">
            <span>Madagascar</span>
            <span>•</span>
            <span className="text-cyan-400">Mvola • Orange Money • Airtel Money</span>
          </div>
        </div>
      </footer>

      {/* Cart Drawer Panel */}
      <CartDrawer 
        isOpen={showCartDrawer}
        onClose={() => setShowCartDrawer(false)}
        cartItems={cart}
        updateQuantity={updateCartQuantity}
        removeFromCart={removeFromCart}
        user={user}
        onCheckout={handleCheckoutInit}
        onOpenAuthModal={() => { setShowCartDrawer(false); setAuthTab('login'); setShowAuthModal(true); }}
      />

      {/* Mobile Money Simulator Modal Overlay */}
      <MobileMoneySim 
        isOpen={showMmModal}
        onClose={() => setShowMmModal(false)}
        paymentInfo={pendingPaymentInfo}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* Authentication Modal Dialog */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass rounded-3xl w-full max-w-[380px] p-6 relative border border-gray-200 dark:border-white/5 animate-slide-in">
            
            <button 
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 hover:text-gray-800 dark:hover:text-white flex items-center justify-center transition-all"
            >
              <X size={18} />
            </button>

            {/* Auth Tab selectors */}
            <div className="flex border-b border-gray-200 dark:border-white/5 mb-6">
              <button 
                onClick={() => { setAuthTab('login'); setAuthError(''); }}
                className={`flex-1 pb-3 text-sm font-bold tracking-tight text-center border-b-2 transition-all ${
                  authTab === 'login' 
                    ? 'border-cyan-400 text-gray-900 dark:text-white' 
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Connexion
              </button>
              <button 
                onClick={() => { setAuthTab('signup'); setAuthError(''); }}
                className={`flex-1 pb-3 text-sm font-bold tracking-tight text-center border-b-2 transition-all ${
                  authTab === 'signup' 
                    ? 'border-cyan-400 text-gray-900 dark:text-white' 
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Inscription
              </button>
            </div>

            {/* Auth Form */}
            <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4 text-xs font-semibold">
              {authTab === 'signup' && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-gray-500">Nom Complet</label>
                  <div className="relative flex items-center">
                    <User size={14} className="absolute left-3.5 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Jean Doe"
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 rounded-xl text-xs focus:border-cyan-400 outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-gray-500">Adresse Email</label>
                <div className="relative flex items-center">
                  <Mail size={14} className="absolute left-3.5 text-gray-400" />
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="client@miray.com (ou admin@miray.com)"
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 rounded-xl text-xs focus:border-cyan-400 outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-gray-500">Mot de passe</label>
                <div className="relative flex items-center">
                  <Lock size={14} className="absolute left-3.5 text-gray-400" />
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="client123 (ou admin123)"
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 rounded-xl text-xs focus:border-cyan-400 outline-none"
                  />
                </div>
              </div>

              {authError && (
                <div className="p-3 bg-red-500/10 border border-red-500/10 text-red-500 rounded-xl text-[10px] flex items-center gap-1.5 font-bold mt-1">
                  <AlertTriangle size={14} />
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="w-full mt-2 py-3 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95"
              >
                {authTab === 'login' ? 'Se connecter' : 'Créer un compte'}
              </button>
            </form>

            {/* Test credentials tips helper */}
            <div className="mt-4 p-3 rounded-xl bg-cyan-400/5 border border-cyan-400/10 text-[9px] text-cyan-400 text-center flex flex-col gap-1">
              <span>💡 Comptes de démonstration :</span>
              <span><strong>Client :</strong> client@miray.com (mdp: client123)</span>
              <span><strong>Admin :</strong> admin@miray.com (mdp: admin123)</span>
            </div>

          </div>
        </div>
      )}

      {/* Floating dynamic Toast Notifications */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`p-4 rounded-xl shadow-lg border text-xs font-bold flex items-center gap-2.5 max-w-sm animate-slide-in ${
              toast.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-400'
                : toast.type === 'error'
                ? 'bg-red-950/90 border-red-500/30 text-red-400'
                : toast.type === 'warning'
                ? 'bg-yellow-950/90 border-yellow-500/30 text-yellow-500'
                : 'bg-blue-950/90 border-blue-500/30 text-blue-400'
            }`}
          >
            {toast.type === 'success' && <CheckCircle2 size={16} />}
            {toast.type === 'error' && <AlertTriangle size={16} />}
            {toast.message}
          </div>
        ))}
      </div>

    </div>
  );
}
