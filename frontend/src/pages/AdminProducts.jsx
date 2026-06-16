import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Edit2, Trash2, Plus, Loader, Tag, LayoutGrid, AlertTriangle, Upload, X, Check, Laptop, Shirt, Home, Utensils, Palette } from 'lucide-react';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals / Form State
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // null for create
  
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryIcon, setNewCategoryIcon] = useState('laptop');

  // Product Form Fields
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    categoryId: '',
    image: ''
  });

  const loadAllData = async () => {
    try {
      setLoading(true);
      const [pData, cData] = await Promise.all([
        api.products.getAll(),
        api.categories.getAll()
      ]);
      setProducts(pData);
      setCategories(cData);
    } catch (err) {
      console.error(err);
      alert('Erreur lors du chargement des données.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      stock: '',
      categoryId: categories[0]?.id || '',
      image: ''
    });
    setShowProductModal(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      stock: product.stock.toString(),
      categoryId: product.categoryId,
      image: product.image
    });
    setShowProductModal(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock)
      };

      if (editingProduct) {
        // Edit
        await api.products.update(editingProduct.id, payload);
      } else {
        // Create
        await api.products.create(payload);
      }
      setShowProductModal(false);
      loadAllData();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l'enregistrement du produit.");
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce produit ?')) return;
    try {
      await api.products.delete(id);
      loadAllData();
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la suppression.');
    }
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    if (!newCategoryName) return;
    try {
      await api.categories.create({ name: newCategoryName, icon: newCategoryIcon });
      setNewCategoryName('');
      setShowCategoryModal(false);
      loadAllData();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la création de la catégorie.");
    }
  };

  const getIconComponent = (iconName) => {
    const icons = {
      laptop: <Laptop size={16} />,
      shirt: <Shirt size={16} />,
      home: <Home size={16} />,
      utensils: <Utensils size={16} />,
      palette: <Palette size={16} />
    };
    return icons[iconName] || <Tag size={16} />;
  };

  if (loading && products.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center h-[50vh] gap-3">
        <Loader className="w-10 h-10 text-cyan-400 animate-spin" />
        <span className="text-sm text-gray-500">Chargement de la console d'administration...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col gap-8">
      {/* Header and top buttons */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h2 className="font-display font-extrabold text-3xl text-gray-800 dark:text-white tracking-tight">
            Gestion des Produits & Stocks
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Ajoutez, modifiez ou réapprovisionnez vos articles de stock.
          </p>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={() => setShowCategoryModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-semibold border border-gray-200 dark:border-white/5 transition-all"
          >
            <Tag size={16} />
            + Catégorie
          </button>
          
          <button 
            onClick={handleOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white rounded-xl text-sm font-semibold shadow-lg shadow-cyan-400/10 transition-all"
          >
            <Plus size={16} />
            Nouveau Produit
          </button>
        </div>
      </div>

      {/* Main product log */}
      <div className="glass rounded-3xl overflow-hidden border border-gray-200 dark:border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-black/10 border-b border-gray-200 dark:border-white/5 text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">
                <th className="p-4 pl-6">Produit</th>
                <th className="p-4">Catégorie</th>
                <th className="p-4 text-right">Prix</th>
                <th className="p-4 text-center">Stock</th>
                <th className="p-4 text-center">Statut</th>
                <th className="p-4 pr-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5 text-sm">
              {products.map((p) => {
                const category = categories.find(c => c.id === p.categoryId);
                const isOutOfStock = p.stock === 0;
                const isLowStock = p.stock > 0 && p.stock < 5;
                
                return (
                  <tr key={p.id} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.01] transition-all">
                    {/* Img + Name */}
                    <td className="p-4 pl-6 flex items-center gap-4">
                      <img 
                        src={p.image} 
                        alt={p.name} 
                        className="w-12 h-12 rounded-lg object-cover bg-gray-200"
                      />
                      <div className="max-w-[200px]">
                        <h4 className="font-bold text-gray-800 dark:text-white truncate" title={p.name}>{p.name}</h4>
                        <p className="text-xs text-gray-400 truncate mt-0.5">{p.description}</p>
                      </div>
                    </td>
                    
                    {/* Category */}
                    <td className="p-4 font-semibold text-gray-600 dark:text-gray-400">
                      {category ? category.name : 'Inconnu'}
                    </td>
                    
                    {/* Price */}
                    <td className="p-4 text-right font-mono font-bold text-gray-700 dark:text-white">
                      {p.price.toLocaleString()} Ar
                    </td>
                    
                    {/* Stock */}
                    <td className="p-4 text-center font-bold font-mono">
                      <span className={isOutOfStock ? 'text-red-500' : isLowStock ? 'text-yellow-500' : 'text-gray-700 dark:text-gray-300'}>
                        {p.stock}
                      </span>
                    </td>
                    
                    {/* Status badge */}
                    <td className="p-4 text-center">
                      {isOutOfStock ? (
                        <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-500 text-[10px] font-extrabold uppercase">Rupture</span>
                      ) : isLowStock ? (
                        <span className="px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-500 text-[10px] font-extrabold uppercase animate-pulse">Faible</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[10px] font-extrabold uppercase">OK</span>
                      )}
                    </td>
                    
                    {/* Actions */}
                    <td className="p-4 pr-6 text-center">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => handleOpenEditModal(p)}
                          className="w-8 h-8 rounded-lg text-cyan-400 hover:bg-cyan-500/10 flex items-center justify-center transition-all"
                          title="Modifier"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="w-8 h-8 rounded-lg text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-all"
                          title="Supprimer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal - Add / Edit Product */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass rounded-3xl w-full max-w-lg overflow-hidden border border-gray-200 dark:border-white/5 animate-slide-in">
            <div className="p-6 border-b border-gray-200 dark:border-white/5 flex justify-between items-center bg-gray-50 dark:bg-white/[0.01]">
              <h3 className="font-display font-bold text-lg text-gray-800 dark:text-white">
                {editingProduct ? 'Modifier le Produit' : 'Créer un Nouveau Produit'}
              </h3>
              <button 
                onClick={() => setShowProductModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 hover:text-gray-800 dark:hover:text-white flex items-center justify-center transition-all"
              >
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleProductSubmit} className="p-6 flex flex-col gap-4 text-sm max-h-[75vh] overflow-y-auto">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500">Nom du produit</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="ex: PC Portable Asus Zenbook"
                  className="px-4 py-2.5 bg-gray-100 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/5 focus:border-cyan-400 outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Description détaillée du produit..."
                  rows="3"
                  className="px-4 py-2.5 bg-gray-100 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/5 focus:border-cyan-400 outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-500">Prix (Ar)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="ex: 120000"
                    className="px-4 py-2.5 bg-gray-100 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/5 focus:border-cyan-400 outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-500">Stock Initial</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                    placeholder="ex: 15"
                    className="px-4 py-2.5 bg-gray-100 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/5 focus:border-cyan-400 outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500">Catégorie</label>
                <select
                  required
                  value={formData.categoryId}
                  onChange={(e) => setFormData(prev => ({ ...prev, categoryId: e.target.value }))}
                  className="px-4 py-2.5 bg-gray-100 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/5 focus:border-cyan-400 outline-none text-gray-700 dark:text-gray-300 cursor-pointer"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500">URL de l'image</label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                  placeholder="https://ex.com/image.jpg"
                  className="px-4 py-2.5 bg-gray-100 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/5 focus:border-cyan-400 outline-none"
                />
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="flex-1 py-3 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 rounded-xl font-bold transition-all"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white rounded-xl font-bold transition-all shadow-lg"
                >
                  Confirmer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Add Category */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass rounded-3xl w-full max-w-sm overflow-hidden border border-gray-200 dark:border-white/5 animate-slide-in">
            <div className="p-6 border-b border-gray-200 dark:border-white/5 flex justify-between items-center bg-gray-50 dark:bg-white/[0.01]">
              <h3 className="font-display font-bold text-lg text-gray-800 dark:text-white">Créer une Catégorie</h3>
              <button 
                onClick={() => setShowCategoryModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 hover:text-gray-800 dark:hover:text-white flex items-center justify-center transition-all"
              >
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleCategorySubmit} className="p-6 flex flex-col gap-4 text-sm">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500">Nom de la catégorie</label>
                <input
                  type="text"
                  required
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="ex: Epicerie fine, Souvenirs..."
                  className="px-4 py-2.5 bg-gray-100 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/5 focus:border-cyan-400 outline-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-gray-500">Icône visuelle</label>
                <div className="grid grid-cols-5 gap-2">
                  {['laptop', 'shirt', 'home', 'utensils', 'palette'].map(ic => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setNewCategoryIcon(ic)}
                      className={`h-10 rounded-xl border flex items-center justify-center transition-all ${
                        newCategoryIcon === ic 
                          ? 'border-cyan-400 text-cyan-400 bg-cyan-400/5' 
                          : 'border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/10 text-gray-400'
                      }`}
                    >
                      {getIconComponent(ic)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="flex-1 py-3 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 rounded-xl font-bold transition-all"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white rounded-xl font-bold transition-all shadow-lg"
                >
                  Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
