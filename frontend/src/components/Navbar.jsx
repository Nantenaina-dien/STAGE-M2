import React from 'react';
import { ShoppingBag, Store, LayoutDashboard, Moon, Sun, ShoppingCart, User, LogOut } from 'lucide-react';

export default function Navbar({ 
  currentTab, 
  setCurrentTab, 
  user, 
  onLogout, 
  onOpenAuthModal, 
  onOpenCart, 
  cartCount,
  theme,
  toggleTheme
}) {
  return (
    <header className="fixed top-0 left-0 w-full h-20 bg-white/85 dark:bg-[#0d1423]/85 backdrop-blur-md border-b border-gray-200 dark:border-white/5 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        
        {/* Logo */}
        <button 
          onClick={() => setCurrentTab('shop')} 
          className="flex items-center gap-3 font-display font-extrabold text-2xl tracking-tight text-gray-800 dark:text-white"
        >
          <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-white shadow-lg shadow-cyan-400/20">
            <ShoppingBag size={20} />
          </span>
          <span>MIRAY <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Market</span></span>
        </button>
        
        {/* Navigation Tabs */}
        <nav className="hidden md:flex gap-4">
          <button
            onClick={() => setCurrentTab('shop')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              currentTab === 'shop' 
                ? 'bg-gray-100 dark:bg-white/5 text-gray-900 dark:text-white' 
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Store size={18} />
            Boutique
          </button>
          
          {user && user.role === 'admin' && (
            <button
              onClick={() => setCurrentTab('admin-dashboard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                currentTab.startsWith('admin') 
                  ? 'bg-gray-100 dark:bg-white/5 text-gray-900 dark:text-white' 
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <LayoutDashboard size={18} />
              Administration
            </button>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          
          {/* Theme Toggle */}
          <button 
            onClick={toggleTheme}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 text-gray-800 dark:text-white transition-all"
            title="Changer de thème"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Cart Trigger */}
          <button 
            onClick={onOpenCart}
            className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 text-gray-800 dark:text-white transition-all"
            title="Panier"
          >
            <ShoppingCart size={18} />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white animate-bounce">
                {cartCount}
              </span>
            )}
          </button>

          {/* User Section */}
          <div className="flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setCurrentTab('profile')}
                  className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 hover:border-cyan-400 dark:hover:border-cyan-500 transition-all text-xs font-medium"
                >
                  <User size={14} className="text-cyan-400" />
                  <span className="max-w-[100px] truncate">{user.name}</span>
                </button>
                <button 
                  onClick={onLogout}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-red-100 hover:bg-red-200 dark:bg-red-500/10 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-all"
                  title="Déconnexion"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <button 
                onClick={onOpenAuthModal}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-cyan-500/10 active:scale-95 transition-all"
              >
                <User size={16} />
                <span className="hidden sm:inline">Se connecter</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
