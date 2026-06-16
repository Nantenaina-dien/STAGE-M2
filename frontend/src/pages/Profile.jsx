import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { User, Mail, Shield, ShieldAlert, ShoppingBag, Loader, Package, Calendar, Tag, ChevronDown, ChevronUp } from 'lucide-react';

export default function Profile({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedOrder, setExpandedOrder] = useState(null); // ID of expanded order details

  useEffect(() => {
    async function loadOrders() {
      if (!user) return;
      try {
        setLoading(true);
        const userOrders = await api.orders.getAll(user.id);
        setOrders(userOrders);
      } catch (err) {
        console.error(err);
        setError('Impossible de charger vos commandes.');
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, [user]);

  const toggleOrderExpand = (orderId) => {
    setExpandedOrder(prev => prev === orderId ? null : orderId);
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: { label: 'En attente', style: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' },
      paid: { label: 'Payé (Préparation)', style: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
      shipped: { label: 'En cours de livraison', style: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
      delivered: { label: 'Livré', style: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' }
    };

    const cfg = configs[status] || { label: status, style: 'bg-gray-500/10 text-gray-500' };

    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.style}`}>
        {cfg.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[50vh] gap-3">
        <Loader className="w-10 h-10 text-cyan-400 animate-spin" />
        <span className="text-sm text-gray-500">Chargement de votre profil...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-6 flex flex-col gap-8">
      
      {/* Profil details card */}
      <div className="glass rounded-3xl p-6 md:p-8 relative overflow-hidden flex flex-col md:flex-row gap-6 items-center">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-cyan-500/10 blur-[50px] z-0"></div>
        
        {/* Avatar */}
        <div className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500 flex items-center justify-center text-white font-extrabold text-3xl shadow-lg shadow-cyan-400/20 z-10">
          {user?.name?.[0]?.toUpperCase() || 'U'}
        </div>
        
        {/* Texts */}
        <div className="flex-1 flex flex-col gap-2 text-center md:text-left z-10">
          <h2 className="font-display font-bold text-2xl text-gray-800 dark:text-white">{user?.name}</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-2 justify-center md:justify-start text-xs text-gray-500 dark:text-gray-400 font-medium">
            <span className="flex items-center gap-1.5"><Mail size={14} className="text-cyan-400" /> {user?.email}</span>
            <span className="flex items-center gap-1.5">
              {user?.role === 'admin' ? (
                <>
                  <ShieldAlert size={14} className="text-red-500 animate-pulse" />
                  <span className="text-red-500 font-bold">Administrateur</span>
                </>
              ) : (
                <>
                  <Shield size={14} className="text-emerald-500" />
                  <span className="text-emerald-500">Client Régulier</span>
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Orders log section */}
      <div className="flex flex-col gap-4">
        <h3 className="font-display font-bold text-xl text-gray-800 dark:text-white flex items-center gap-2">
          <ShoppingBag size={20} className="text-cyan-400" />
          Mon historique de commandes ({orders.length})
        </h3>
        
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="glass rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-3">
            <Package className="w-12 h-12 text-gray-500" />
            <h4 className="font-display font-semibold text-lg text-gray-400">Aucune commande effectuée</h4>
            <p className="text-xs text-gray-500 max-w-[300px]">
              Vous n'avez pas encore passé de commande. Dès que vous achèterez un produit, il apparaîtra ici.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {orders.map((order) => {
              const isExpanded = expandedOrder === order.id;
              
              return (
                <div 
                  key={order.id}
                  className="glass rounded-2xl overflow-hidden transition-all duration-300 border border-gray-200 dark:border-white/5"
                >
                  {/* Collapsed view summary */}
                  <div 
                    onClick={() => toggleOrderExpand(order.id)}
                    className="p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-gray-100/50 dark:hover:bg-white/[0.02] transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                        <Package size={18} />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-gray-800 dark:text-white">{order.id}</h4>
                        <span className="flex items-center gap-1 text-[11px] text-gray-400 mt-0.5">
                          <Calendar size={11} />
                          {new Date(order.date).toLocaleDateString()} à {new Date(order.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right hidden sm:block">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Montant</span>
                        <span className="font-display font-bold text-gray-800 dark:text-cyan-400">{order.total.toLocaleString()} Ar</span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        {getStatusBadge(order.status)}
                        {isExpanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                      </div>
                    </div>
                  </div>

                  {/* Expanded details */}
                  {isExpanded && (
                    <div className="px-5 pb-5 pt-2 border-t border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-white/[0.01] flex flex-col gap-4 text-sm">
                      {/* Products bought */}
                      <div className="flex flex-col gap-2">
                        <span className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Articles Commandés</span>
                        <div className="flex flex-col gap-2">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-white dark:bg-[#121a2d]/30 px-4 py-2.5 rounded-xl border border-gray-100 dark:border-white/5">
                              <span className="font-medium text-gray-800 dark:text-white">{item.name} <span className="text-cyan-400 font-bold text-xs ml-1">x{item.quantity}</span></span>
                              <span className="font-mono text-xs">{(item.price * item.quantity).toLocaleString()} Ar</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Shipping & Payment details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                        <div className="p-4 rounded-xl bg-white dark:bg-[#121a2d]/30 border border-gray-100 dark:border-white/5 flex flex-col gap-1.5">
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Adresse de Livraison</span>
                          <span className="text-xs font-semibold">{order.address || 'Livraison à domicile'}</span>
                        </div>
                        <div className="p-4 rounded-xl bg-white dark:bg-[#121a2d]/30 border border-gray-100 dark:border-white/5 flex flex-col gap-1.5">
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Mode de Paiement</span>
                          <span className="text-xs font-semibold flex items-center gap-1.5">
                            <Tag size={12} className="text-cyan-400" />
                            Paiement via <strong className="text-cyan-400">{order.paymentMethod}</strong> ({order.operatorNumber})
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
