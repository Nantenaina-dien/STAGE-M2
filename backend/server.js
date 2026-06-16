import express from 'express';
import cors from 'cors';
import {
  getProducts,
  saveProduct,
  deleteProduct,
  getCategories,
  saveCategory,
  getUserByEmail,
  saveUser,
  getOrders,
  saveOrder,
  updateOrderStatus,
  getDashboardStats
} from './db.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middelwares
app.use(cors());
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// --- ROUTES AUTHENTIFICATION ---

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Veuillez saisir tous les champs.' });
    }
    
    const user = await getUserByEmail(email);
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
    }
    
    // Renvoyer l'utilisateur sans le mot de passe
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la connexion.' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Veuillez saisir tous les champs.' });
    }
    
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Cet email est déjà utilisé.' });
    }
    
    const newUser = await saveUser({ name, email, password, role: 'client' });
    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la création du compte.' });
  }
});

// --- ROUTES PRODUITS ---

app.get('/api/products', async (req, res) => {
  try {
    const products = await getProducts();
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des produits.' });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const { name, description, price, stock, categoryId, image } = req.body;
    if (!name || !price || stock === undefined || !categoryId) {
      return res.status(400).json({ error: 'Champs obligatoires manquants.' });
    }
    
    const newProduct = await saveProduct({
      name,
      description: description || '',
      price: parseFloat(price),
      stock: parseInt(stock),
      categoryId,
      image: image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60'
    });
    res.status(201).json(newProduct);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la création du produit.' });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, categoryId, image } = req.body;
    
    const updatedProduct = await saveProduct({
      id,
      name,
      description,
      price: parseFloat(price),
      stock: parseInt(stock),
      categoryId,
      image
    });
    res.json(updatedProduct);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la modification du produit.' });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await deleteProduct(id);
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la suppression du produit.' });
  }
});

// --- ROUTES CATEGORIES ---

app.get('/api/categories', async (req, res) => {
  try {
    const categories = await getCategories();
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des catégories.' });
  }
});

app.post('/api/categories', async (req, res) => {
  try {
    const { name, icon } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Le nom de la catégorie est obligatoire.' });
    }
    const newCategory = await saveCategory({ name, icon: icon || 'tag' });
    res.status(201).json(newCategory);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la création de la catégorie.' });
  }
});

// --- ROUTES COMMANDES ---

app.get('/api/orders', async (req, res) => {
  try {
    const { userId } = req.query;
    let orders = await getOrders();
    if (userId) {
      orders = orders.filter(o => o.userId === userId);
    }
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des commandes.' });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { userId, userName, items, total, paymentMethod, operatorNumber } = req.body;
    if (!userId || !items || !items.length || !total || !paymentMethod || !operatorNumber) {
      return res.status(400).json({ error: 'Informations de commande incomplètes.' });
    }
    
    const newOrder = await saveOrder({
      userId,
      userName,
      items,
      total,
      paymentMethod,
      operatorNumber,
      status: 'pending' // Commande en attente (jusqu'à paiement ou confirmation)
    });
    
    res.status(201).json(newOrder);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la création de la commande.' });
  }
});

app.put('/api/orders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'Le statut est obligatoire.' });
    }
    
    const updated = await updateOrderStatus(id, status);
    if (!updated) {
      return res.status(404).json({ error: 'Commande introuvable.' });
    }
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de la commande.' });
  }
});

// --- STATISTIQUES TABLEAU DE BORD ---

app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const stats = await getDashboardStats();
    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors du calcul des statistiques.' });
  }
});

// Lancement du serveur
app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`   MIRAY Market API running on port ${PORT}`);
  console.log(`===================================================`);
});
