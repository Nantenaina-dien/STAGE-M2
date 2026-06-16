import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import StatCard from '../components/StatCard';
import { Loader, TrendingUp, ShoppingBag, AlertTriangle, Users, ArrowUpRight, RefreshCw, Plus } from 'lucide-react';

export default function Dashboard({ setCurrentTab }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null); // ID of product being restocked

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await api.stats.getDashboard();
      setStats(data);
    } catch (err) {
      console.error(err);
      setError('Impossible de récupérer les statistiques de vente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleQuickRestock = async (productId) => {
    try {
      setUpdatingId(productId);
      const prod = await api.products.getAll();
      const target = prod.find(p => p.id === productId);
      if (!target) return;

      const updatedStock = target.stock + 10;
      await api.products.update(productId, {
        ...target,
        stock: updatedStock
      });
      
      // Recharger les stats
      const data = await api.stats.getDashboard();
      setStats(data);
    } catch (err) {
      console.error(err);
      alert('Erreur lors du réapprovisionnement.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex flex-col justify-center items-center h-[50vh] gap-3">
        <Loader className="w-10 h-10 text-cyan-400 animate-spin" />
        <span className="text-sm text-gray-500">Calcul des statistiques...</span>
      </div>
    );
  }

  // Calculs pour les SVG Charts
  const getLineChartPoints = () => {
    if (!stats || !stats.salesEvolution || stats.salesEvolution.length === 0) return '';
    const data = stats.salesEvolution;
    const maxAmount = Math.max(...data.map(d => d.amount), 100000); // minimum scale limit
    
    // Configurer le viewport SVG: 500x150
    const width = 500;
    const height = 150;
    const padding = 20;
    
    const points = data.map((d, i) => {
      const x = padding + (i * (width - (2 * padding)) / (data.length - 1));
      const y = (height - padding) - (d.amount * (height - (2 * padding)) / maxAmount);
      return `${x},${y}`;
    }).join(' ');
    
    return points;
  };

  const getLineChartAreaPoints = () => {
    if (!stats || !stats.salesEvolution || stats.salesEvolution.length === 0) return '';
    const points = getLineChartPoints();
    
    const width = 500;
    const height = 150;
    const padding = 20;
    
    // Pour fermer le polygone du dégradé sous la courbe
    const firstX = padding;
    const lastX = width - padding;
    const bottomY = height - padding;
    
    return `${firstX},${bottomY} ${points} ${lastX},${bottomY}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col gap-8">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display font-extrabold text-3xl text-gray-800 dark:text-white tracking-tight">
            Tableau de Bord
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Analyses et indicateurs du MIRAY Market.
          </p>
        </div>
        
        <button 
          onClick={fetchStats}
          className="p-3 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 hover:text-cyan-400 dark:hover:text-cyan-400 transition-all shadow-sm"
          title="Rafraîchir les données"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Chiffre d'Affaires" 
          value={`${stats?.totalRevenue?.toLocaleString()} Ar`} 
          icon={<TrendingUp size={20} />} 
          description="Ventes confirmées" 
          colorClass="bg-emerald-500 shadow-emerald-500/10"
        />
        <StatCard 
          title="Commandes à Valider" 
          value={stats?.pendingOrders || 0} 
          icon={<ShoppingBag size={20} />} 
          description="En attente de traitement" 
          colorClass="bg-yellow-500 shadow-yellow-500/10"
        />
        <StatCard 
          title="Alertes Rupture" 
          value={stats?.lowStockCount || 0} 
          icon={<AlertTriangle size={20} />} 
          description="Stock inférieur à 5 unités" 
          colorClass="bg-red-500 shadow-red-500/10"
        />
        <StatCard 
          title="Total Clients" 
          value={stats?.clientCount || 0} 
          icon={<Users size={20} />} 
          description="Comptes enregistrés" 
          colorClass="bg-blue-500 shadow-blue-500/10"
        />
      </div>

      {/* SVG Graphics Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Sales Curve Chart (Line Chart) */}
        <div className="glass rounded-3xl p-6 lg:col-span-2 border border-gray-200 dark:border-white/5 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h4 className="font-display font-bold text-base text-gray-800 dark:text-white flex items-center gap-2">
              <TrendingUp size={16} className="text-cyan-400" />
              Évolution des Ventes (7 Derniers Jours)
            </h4>
          </div>

          <div className="relative w-full h-[180px] mt-2 bg-gray-50/50 dark:bg-black/20 rounded-2xl border border-gray-200 dark:border-white/5 p-4 flex items-center justify-center">
            {stats?.salesEvolution && stats.salesEvolution.length > 0 ? (
              <svg viewBox="0 0 500 150" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00f2fe" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#00f2fe" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                
                {/* Grid horizontal lines */}
                <line x1="20" y1="20" x2="480" y2="20" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <line x1="20" y1="75" x2="480" y2="75" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <line x1="20" y1="130" x2="480" y2="130" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

                {/* Shaded Area */}
                <polygon points={getLineChartAreaPoints()} fill="url(#areaGrad)" />
                
                {/* Chart Line */}
                <polyline
                  fill="none"
                  stroke="#00f2fe"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={getLineChartPoints()}
                  className="drop-shadow-[0_4px_10px_rgba(0,242,254,0.3)]"
                />

                {/* Grid Dots */}
                {stats.salesEvolution.map((d, i) => {
                  const maxAmount = Math.max(...stats.salesEvolution.map(item => item.amount), 100000);
                  const x = 20 + (i * 460 / (stats.salesEvolution.length - 1));
                  const y = 130 - (d.amount * 110 / maxAmount);
                  return (
                    <g key={i} className="group cursor-pointer">
                      <circle cx={x} cy={y} r="5" fill="#4facfe" stroke="#fff" strokeWidth="1.5" className="transition-all hover:r-7" />
                      <title>{`${d.date} : ${d.amount.toLocaleString()} Ar`}</title>
                    </g>
                  );
                })}
              </svg>
            ) : (
              <span className="text-xs text-gray-500">Pas de ventes à afficher</span>
            )}
          </div>
          
          <div className="flex justify-between text-[9px] text-gray-400 px-2 font-mono">
            {stats?.salesEvolution?.map((d, i) => (
              <span key={i}>{d.date.substring(5)}</span>
            ))}
          </div>
        </div>

        {/* Categories Share Chart (Bar layout) */}
        <div className="glass rounded-3xl p-6 border border-gray-200 dark:border-white/5 flex flex-col gap-4">
          <h4 className="font-display font-bold text-base text-gray-800 dark:text-white flex items-center gap-2">
            Ventes par Catégorie
          </h4>
          
          <div className="flex flex-col gap-3 mt-2 flex-1 justify-center">
            {stats?.revenueByCategory && Object.keys(stats.revenueByCategory).length > 0 ? (
              Object.entries(stats.revenueByCategory).map(([name, val], idx) => {
                const maxVal = Math.max(...Object.values(stats.revenueByCategory), 1);
                const percent = (val / maxVal) * 100;
                
                // Color sequence for visual premium look
                const gradientClasses = [
                  'from-cyan-400 to-blue-500',
                  'from-purple-400 to-pink-500',
                  'from-emerald-400 to-teal-500',
                  'from-yellow-400 to-orange-500',
                  'from-red-400 to-rose-500'
                ][idx % 5];

                return (
                  <div key={name} className="flex flex-col gap-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-700 dark:text-gray-300 truncate max-w-[150px]">{name}</span>
                      <span className="font-mono text-cyan-400">{val.toLocaleString()} Ar</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full bg-gradient-to-r ${gradientClasses} rounded-full transition-all duration-1000`}
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <span className="text-xs text-gray-500 text-center">Pas de données disponibles</span>
            )}
          </div>
        </div>
      </div>

      {/* Low stock alerts log & management */}
      <div className="flex flex-col gap-4">
        <h4 className="font-display font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
          <AlertTriangle size={18} className="text-red-500" />
          Alertes de Réapprovisionnement ({stats?.lowStockProducts?.length || 0})
        </h4>

        {stats?.lowStockProducts?.length === 0 ? (
          <div className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 text-emerald-500 text-sm font-semibold flex items-center gap-2">
            ✓ Tous les produits ont un niveau de stock satisfaisant (supérieur ou égal à 5).
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats?.lowStockProducts?.map((p) => (
              <div 
                key={p.id}
                className="glass rounded-2xl p-5 border border-red-500/15 bg-red-500/[0.01] flex justify-between items-center gap-4 transition-all hover:border-red-500/30"
              >
                <div>
                  <h5 className="font-bold text-sm text-gray-800 dark:text-white truncate max-w-[150px]">
                    {p.name}
                  </h5>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-500/10 text-red-500 text-[10px] font-extrabold uppercase mt-1">
                    Stock : {p.stock} unité{p.stock > 1 ? 's' : ''}
                  </span>
                </div>
                
                <button
                  onClick={() => handleQuickRestock(p.id)}
                  disabled={updatingId === p.id}
                  className="h-10 w-10 flex items-center justify-center rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 active:scale-95 transition-all"
                  title="Réapprovisionner +10"
                >
                  {updatingId === p.id ? (
                    <Loader size={16} className="animate-spin" />
                  ) : (
                    <Plus size={16} />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
