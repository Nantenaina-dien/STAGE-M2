import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Search, SlidersHorizontal, Loader, Tag, ShoppingCart, Info, TrendingUp, AlertTriangle } from 'lucide-react';

export default function Shop({ addToCart, onOpenAuthModal }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filters state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState('default'); // 'default', 'price-asc', 'price-desc'

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [prodList, catList] = await Promise.all([
          api.products.getAll(),
          api.categories.getAll()
        ]);
        setProducts(prodList);
        setCategories(catList);
      } catch (err) {
        console.error(err);
        setError('Impossible de charger les données de la boutique.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filter & Sort logic
  const filteredProducts = products
    .filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                            p.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortOrder === 'price-asc') return a.price - b.price;
      if (sortOrder === 'price-desc') return b.price - a.price;
      return 0;
    });

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[50vh] gap-3">
        <Loader className="w-10 h-10 text-cyan-400 animate-spin" />
        <span className="text-sm text-gray-500">Chargement de la boutique...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col gap-8">
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-gray-900 via-[#0a1122] to-gray-900 border border-white/5 p-8 md:p-12 shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-cyan-500/10 blur-[80px] z-0"></div>
        <div className="relative z-10 max-w-xl flex flex-col gap-4">
          <span className="inline-flex px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-bold uppercase tracking-wider w-fit">
            Nouveautés Disponibles
          </span>
          <h1 className="font-display font-extrabold text-3xl md:text-5xl text-white tracking-tight leading-tight">
            Système MIRAY <br />Boutique & Stocks
          </h1>
          <p className="text-sm md:text-base text-gray-400 leading-relaxed">
            Consultez notre catalogue de produits mis à jour en temps réel. Commandez en quelques secondes par Mobile Money.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Search */}
        <div className="relative w-full md:max-w-md flex items-center">
          <Search size={18} className="absolute left-4 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un produit ou une marque..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white/5 dark:bg-[#121a2d]/50 border border-gray-200 dark:border-white/5 text-sm focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition-all placeholder:text-gray-500"
          />
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <SlidersHorizontal size={16} className="text-gray-400" />
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="px-4 py-3 rounded-2xl bg-white/5 dark:bg-[#121a2d]/50 border border-gray-200 dark:border-white/5 text-sm focus:border-cyan-400 outline-none transition-all cursor-pointer text-gray-700 dark:text-gray-300"
          >
            <option value="default">Trier par défaut</option>
            <option value="price-asc">Prix : Croissant</option>
            <option value="price-desc">Prix : Décroissant</option>
          </select>
        </div>
      </div>

      {/* Categories horizontal list */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all whitespace-nowrap border ${
            selectedCategory === 'all'
              ? 'bg-cyan-500 border-cyan-500 text-white shadow-lg shadow-cyan-500/10'
              : 'border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/10 text-gray-500 dark:text-gray-400'
          }`}
        >
          Tous les produits
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all whitespace-nowrap border ${
              selectedCategory === cat.id
                ? 'bg-cyan-500 border-cyan-500 text-white shadow-lg shadow-cyan-500/10'
                : 'border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/10 text-gray-500 dark:text-gray-400'
            }`}
          >
            <Tag size={12} />
            {cat.name}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {error ? (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl text-center">
          {error}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
          <Info className="w-12 h-12 text-gray-500" />
          <h3 className="font-display font-semibold text-lg text-gray-400">Aucun produit trouvé</h3>
          <p className="text-xs text-gray-500">Essayez d'ajuster vos filtres de recherche.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((p) => {
            const isOutOfStock = p.stock === 0;
            const isLowStock = p.stock > 0 && p.stock < 5;

            return (
              <div 
                key={p.id}
                className="group flex flex-col bg-white dark:bg-[#121a2d]/40 border border-gray-200 dark:border-white/5 rounded-3xl overflow-hidden transition-all duration-300 hover:translate-y-[-4px] hover:shadow-xl hover:border-gray-300 dark:hover:border-white/10 relative"
              >
                {/* Product Image */}
                <div className="relative aspect-video bg-gray-200 overflow-hidden">
                  <img 
                    src={p.image} 
                    alt={p.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Category overlay */}
                  <span className="absolute top-3 left-3 px-2 py-1 rounded-lg bg-black/60 text-white text-[10px] font-bold uppercase backdrop-blur-sm">
                    {categories.find(c => c.id === p.categoryId)?.name || 'Produit'}
                  </span>
                  
                  {/* Stock Badges */}
                  {isOutOfStock ? (
                    <span className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-red-600 text-white text-[10px] font-bold uppercase shadow">
                      Rupture de Stock
                    </span>
                  ) : isLowStock ? (
                    <span className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-yellow-500 text-gray-900 text-[10px] font-bold uppercase shadow flex items-center gap-1 animate-pulse">
                      <AlertTriangle size={10} />
                      Stock Faible ({p.stock})
                    </span>
                  ) : null}
                </div>

                {/* Details */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-semibold text-gray-800 dark:text-gray-100 group-hover:text-cyan-400 transition-colors line-clamp-1">
                      {p.name}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>
                  </div>

                  <div className="flex justify-between items-center mt-auto pt-2 border-t border-gray-100 dark:border-white/5">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Prix</span>
                      <span className="font-display font-extrabold text-lg text-cyan-400">
                        {p.price.toLocaleString()} Ar
                      </span>
                    </div>

                    <button
                      onClick={() => addToCart(p)}
                      disabled={isOutOfStock}
                      className={`h-10 px-4 rounded-xl flex items-center justify-center gap-2 text-xs font-bold shadow-md active:scale-95 transition-all ${
                        isOutOfStock 
                          ? 'bg-gray-200 dark:bg-white/5 text-gray-400 dark:text-gray-600 cursor-not-allowed shadow-none' 
                          : 'bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white shadow-cyan-400/10'
                      }`}
                    >
                      <ShoppingCart size={14} />
                      Ajouter
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
