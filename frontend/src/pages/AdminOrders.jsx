import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Loader, Search, RefreshCw, CheckCircle2, Truck, PackageCheck, Calendar, Phone, CreditCard, ChevronDown, ChevronUp } from 'lucide-react';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [expandedOrder, setExpandedOrder] = useState(null); // ID of expanded order details
  const [actionId, setActionId] = useState(null); // Product action loading state

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await api.orders.getAll();
      setOrders(data);
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les commandes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId, currentStatus) => {
    let nextStatus = 'pending';
    if (currentStatus === 'pending') nextStatus = 'paid';
    else if (currentStatus === 'paid') nextStatus = 'shipped';
    else if (currentStatus === 'shipped') nextStatus = 'delivered';

    try {
      setActionId(orderId);
      await api.orders.updateStatus(orderId, nextStatus);
      // Re-fetch orders list to display updated status
      const data = await api.orders.getAll();
      setOrders(data);
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la mise à jour du statut.');
    } finally {
      setActionId(null);
    }
  };

  const toggleOrderExpand = (orderId) => {
    setExpandedOrder(prev => prev === orderId ? null : orderId);
  };

  // Filter orders by ID or User Name
  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(search.toLowerCase()) ||
    o.userName.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusBadge = (status) => {
    const configs = {
      pending: { label: 'En attente', style: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' },
      paid: { label: 'Payé (Préparation)', style: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
      shipped: { label: 'Expédié', style: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
      delivered: { label: 'Livré', style: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' }
    };
    const cfg = configs[status] || { label: status, style: 'bg-gray-500/10 text-gray-500' };
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.style}`}>
        {cfg.label}
      </span>
    );
  };

  if (loading && orders.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center h-[50vh] gap-3">
        <Loader className="w-10 h-10 text-cyan-400 animate-spin" />
        <span className="text-sm text-gray-500">Chargement du journal des commandes...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col gap-8">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display font-extrabold text-3xl text-gray-800 dark:text-white tracking-tight">
            Gestion des Commandes
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Gérez et mettez à jour le statut d'expédition des commandes clients.
          </p>
        </div>
        
        <button 
          onClick={fetchOrders}
          className="p-3 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 hover:text-cyan-400 dark:hover:text-cyan-400 transition-all shadow-sm"
          title="Rafraîchir les commandes"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Search Input */}
      <div className="relative w-full max-w-md flex items-center">
        <Search size={18} className="absolute left-4 text-gray-400" />
        <input
          type="text"
          placeholder="Rechercher par numéro de commande ou client..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white/5 dark:bg-[#121a2d]/50 border border-gray-200 dark:border-white/5 text-sm focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition-all placeholder:text-gray-500"
        />
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl">
          {error}
        </div>
      )}

      {/* Orders log table */}
      <div className="glass rounded-3xl overflow-hidden border border-gray-200 dark:border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-black/10 border-b border-gray-200 dark:border-white/5 text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">
                <th className="p-4 pl-6">Commande</th>
                <th className="p-4">Client</th>
                <th className="p-4">Paiement</th>
                <th className="p-4 text-right">Total</th>
                <th className="p-4 text-center">Statut</th>
                <th className="p-4 pr-6 text-center">Actions / Traitement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5 text-sm">
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrder === order.id;
                
                return (
                  <React.Fragment key={order.id}>
                    {/* Standard Table Row */}
                    <tr className="hover:bg-gray-50/30 dark:hover:bg-white/[0.005] transition-all">
                      
                      {/* ID and Date */}
                      <td className="p-4 pl-6">
                        <button 
                          onClick={() => toggleOrderExpand(order.id)}
                          className="flex items-center gap-2 font-bold text-gray-800 dark:text-white hover:text-cyan-400 text-left transition-colors"
                        >
                          {order.id}
                          {isExpanded ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
                        </button>
                        <span className="flex items-center gap-1 text-[10px] text-gray-400 mt-1">
                          <Calendar size={10} />
                          {new Date(order.date).toLocaleDateString()}
                        </span>
                      </td>
                      
                      {/* Username */}
                      <td className="p-4 font-semibold text-gray-700 dark:text-gray-300">
                        {order.userName}
                      </td>
                      
                      {/* Payment Info */}
                      <td className="p-4">
                        <span className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                          <CreditCard size={12} className="text-cyan-400" />
                          {order.paymentMethod}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] text-gray-400 mt-0.5">
                          <Phone size={10} />
                          {order.operatorNumber}
                        </span>
                      </td>
                      
                      {/* Total */}
                      <td className="p-4 text-right font-mono font-bold text-cyan-500">
                        {order.total.toLocaleString()} Ar
                      </td>
                      
                      {/* Status */}
                      <td className="p-4 text-center">
                        {getStatusBadge(order.status)}
                      </td>
                      
                      {/* Treatment Buttons */}
                      <td className="p-4 pr-6 text-center">
                        {order.status === 'delivered' ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                            ✓ Traitement Fini
                          </span>
                        ) : (
                          <button
                            onClick={() => handleUpdateStatus(order.id, order.status)}
                            disabled={actionId === order.id}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md inline-flex items-center gap-1.5 active:scale-95 ${
                              order.status === 'pending'
                                ? 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-90 text-white shadow-blue-500/10'
                                : order.status === 'paid'
                                ? 'bg-gradient-to-r from-purple-500 to-pink-600 hover:opacity-90 text-white shadow-purple-500/10'
                                : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 text-white shadow-emerald-500/10'
                            }`}
                          >
                            {actionId === order.id ? (
                              <Loader size={12} className="animate-spin" />
                            ) : order.status === 'pending' ? (
                              <>
                                <CheckCircle2 size={12} />
                                Valider Paiement
                              </>
                            ) : order.status === 'paid' ? (
                              <>
                                <Truck size={12} />
                                Expédier
                              </>
                            ) : (
                              <>
                                <PackageCheck size={12} />
                                Livrer
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>

                    {/* Expandable details panel row */}
                    {isExpanded && (
                      <tr>
                        <td colSpan="6" className="bg-gray-50/50 dark:bg-white/[0.005] border-b border-gray-200 dark:border-white/5 p-5">
                          <div className="max-w-xl flex flex-col gap-4 text-xs">
                            {/* Products summary list */}
                            <div className="flex flex-col gap-1.5">
                              <span className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Contenu de la Commande</span>
                              <div className="flex flex-col gap-2">
                                {order.items.map((item, idx) => (
                                  <div key={idx} className="flex justify-between items-center bg-white dark:bg-[#121a2d]/30 px-4 py-2.5 rounded-xl border border-gray-200/50 dark:border-white/5">
                                    <span className="font-semibold text-gray-800 dark:text-white">
                                      {item.name} <span className="text-cyan-400 font-bold ml-1">x{item.quantity}</span>
                                    </span>
                                    <span className="font-mono font-bold">{(item.price * item.quantity).toLocaleString()} Ar</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            
                            {/* Shipping address details */}
                            <div className="p-3 bg-white dark:bg-[#121a2d]/30 border border-gray-200/50 dark:border-white/5 rounded-xl">
                              <span className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider block mb-1">Adresse de livraison</span>
                              <span className="font-medium text-gray-700 dark:text-gray-300">{order.address || 'Livraison à domicile'}</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
