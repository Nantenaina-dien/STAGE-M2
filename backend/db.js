import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'data', 'db.json');

// Données initiales de test (Seed)
const initialDb = {
  users: [
    {
      id: "usr-admin",
      name: "Administrateur MIRAY",
      email: "admin@miray.com",
      password: "admin123", // Dans un cas réel, haché avec bcrypt
      role: "admin"
    },
    {
      id: "usr-client",
      name: "Nantenaina Raak",
      email: "client@miray.com",
      password: "client123",
      role: "client"
    }
  ],
  categories: [
    { id: "cat-1", name: "Informatique & Électronique", icon: "laptop" },
    { id: "cat-2", name: "Mode & Vêtements", icon: "shirt" },
    { id: "cat-3", name: "Maison & Décoration", icon: "home" },
    { id: "cat-4", name: "Épicerie Fine", icon: "utensils" },
    { id: "cat-5", name: "Artisanat Local", icon: "palette" }
  ],
  products: [
    {
      id: "prod-1",
      name: "PC Portable Miray Ultra-Book",
      description: "Écran 15.6 FHD, Processeur Intel i7, 16Go RAM, 512Go SSD. Ultra-fin et léger pour le travail.",
      price: 1800000,
      stock: 8,
      categoryId: "cat-1",
      image: "https://images.unsplash.com/photo-1496181130204-7552cc14b1e0?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: "prod-2",
      name: "Smartphone M-Phone Pro",
      description: "Écran Super AMOLED 120Hz, triple capteur photo 64MP, autonomie de 2 jours. 128Go stockage.",
      price: 950000,
      stock: 15,
      categoryId: "cat-1",
      image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: "prod-3",
      name: "Écouteurs Sans Fil Neon-Buds",
      description: "Réduction active du bruit, résistants à l'eau IPX5, autonomie 24h avec le boîtier de charge.",
      price: 120000,
      stock: 2, // Alerte stock bas
      categoryId: "cat-1",
      image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: "prod-4",
      name: "T-shirt Coton MIRAY Classic",
      description: "100% coton biologique, tissu épais et respirant, coupe moderne unisexe.",
      price: 25000,
      stock: 30,
      categoryId: "cat-2",
      image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: "prod-5",
      name: "Veste en cuir Vintage",
      description: "Cuir véritable sélectionné, doublure satinée, coupe motard vintage. Fait main.",
      price: 180000,
      stock: 4, // Alerte stock bas
      categoryId: "cat-2",
      image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: "prod-6",
      name: "Lampe Connectée Glass-Glow",
      description: "Lampe de chevet tactile RGB avec connexion Wi-Fi et contrôle par application mobile.",
      price: 85000,
      stock: 12,
      categoryId: "cat-3",
      image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: "prod-7",
      name: "Set de Canapés Modernes",
      description: "Canapé d'angle convertible 3 places, tissu anti-tache ultra-confortable, piètement chêne.",
      price: 1200000,
      stock: 3, // Alerte stock bas
      categoryId: "cat-3",
      image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: "prod-8",
      name: "Chocolat Fin Mora Mora 85%",
      description: "Chocolat noir grand cru de Madagascar, notes fruitées et équilibrées, fèves équitables.",
      price: 12000,
      stock: 50,
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1549007994-cb92ca714503?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: "prod-9",
      name: "Miel Sauvage de Manakara",
      description: "Miel d'eucalyptus 100% pur et naturel de la forêt de Manakara, texture onctueuse.",
      price: 28000,
      stock: 25,
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: "prod-10",
      name: "Panier tressé en Rabane",
      description: "Panier traditionnel tressé à la main à Antsirabe, résistant et idéal pour les courses.",
      price: 15000,
      stock: 40,
      categoryId: "cat-5",
      image: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=500&auto=format&fit=crop&q=60"
    }
  ],
  orders: [
    {
      id: "ord-1001",
      userId: "usr-client",
      userName: "Nantenaina Raak",
      date: "2026-06-14T12:30:00.000Z",
      items: [
        {
          productId: "prod-1",
          name: "PC Portable Miray Ultra-Book",
          price: 1800000,
          quantity: 1
        },
        {
          productId: "prod-8",
          name: "Chocolat Fin Mora Mora 85%",
          price: 12000,
          quantity: 2
        }
      ],
      total: 1824000,
      status: "delivered",
      paymentMethod: "Mvola",
      operatorNumber: "0341122233"
    },
    {
      id: "ord-1002",
      userId: "usr-client",
      userName: "Nantenaina Raak",
      date: "2026-06-15T06:15:00.000Z",
      items: [
        {
          productId: "prod-3",
          name: "Écouteurs Sans Fil Neon-Buds",
          price: 120000,
          quantity: 1
        }
      ],
      total: 120000,
      status: "paid",
      paymentMethod: "Orange Money",
      operatorNumber: "0324455566"
    }
  ]
};

// Lecture de la base de données
export async function readDb() {
  try {
    const data = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // Si le fichier n'existe pas, on crée le répertoire et le fichier avec les données initiales
    if (error.code === 'ENOENT') {
      await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
      await writeDb(initialDb);
      return initialDb;
    }
    throw error;
  }
}

// Écriture dans la base de données
export async function writeDb(data) {
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// --- FONCTIONS UTILIRES CRUD ---

// Produits
export async function getProducts() {
  const db = await readDb();
  return db.products;
}

export async function getProductById(id) {
  const db = await readDb();
  return db.products.find(p => p.id === id);
}

export async function saveProduct(product) {
  const db = await readDb();
  if (product.id) {
    // Modification
    const idx = db.products.findIndex(p => p.id === product.id);
    if (idx !== -1) {
      db.products[idx] = { ...db.products[idx], ...product };
    }
  } else {
    // Création
    product.id = `prod-${Date.now()}`;
    db.products.push(product);
  }
  await writeDb(db);
  return product;
}

export async function deleteProduct(id) {
  const db = await readDb();
  db.products = db.products.filter(p => p.id !== id);
  await writeDb(db);
  return true;
}

// Catégories
export async function getCategories() {
  const db = await readDb();
  return db.categories;
}

export async function saveCategory(category) {
  const db = await readDb();
  category.id = `cat-${Date.now()}`;
  db.categories.push(category);
  await writeDb(db);
  return category;
}

// Utilisateurs
export async function getUsers() {
  const db = await readDb();
  return db.users;
}

export async function getUserByEmail(email) {
  const db = await readDb();
  return db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
}

export async function saveUser(user) {
  const db = await readDb();
  user.id = `usr-${Date.now()}`;
  user.role = user.role || 'client';
  db.users.push(user);
  await writeDb(db);
  return user;
}

// Commandes
export async function getOrders() {
  const db = await readDb();
  return db.orders;
}

export async function saveOrder(order) {
  const db = await readDb();
  
  // Générer ID
  order.id = `ord-${1000 + db.orders.length + 1}`;
  order.date = new Date().toISOString();
  order.status = order.status || 'pending';
  
  // Déduire le stock des produits commandés
  for (const item of order.items) {
    const prod = db.products.find(p => p.id === item.productId);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.quantity);
    }
  }
  
  db.orders.unshift(order); // Ajouter en premier (plus récent)
  await writeDb(db);
  return order;
}

export async function updateOrderStatus(orderId, status) {
  const db = await readDb();
  const order = db.orders.find(o => o.id === orderId);
  if (order) {
    order.status = status;
    await writeDb(db);
    return order;
  }
  return null;
}

// Statistiques du Tableau de bord
export async function getDashboardStats() {
  const db = await readDb();
  
  // Chiffre d'affaires total
  const totalRevenue = db.orders
    .filter(o => o.status === 'paid' || o.status === 'shipped' || o.status === 'delivered')
    .reduce((sum, o) => sum + o.total, 0);

  // Commandes en attente de traitement
  const pendingOrders = db.orders.filter(o => o.status === 'pending').length;

  // Alertes de stock bas (stock < 5)
  const lowStockCount = db.products.filter(p => p.stock < 5).length;
  const lowStockProducts = db.products.filter(p => p.stock < 5).map(p => ({
    id: p.id,
    name: p.name,
    stock: p.stock
  }));

  // Nombre de clients
  const clientCount = db.users.filter(u => u.role === 'client').length;

  // Répartition du chiffre d'affaires par catégorie
  const revenueByCategory = {};
  db.categories.forEach(cat => {
    revenueByCategory[cat.name] = 0;
  });

  db.orders
    .filter(o => o.status === 'paid' || o.status === 'shipped' || o.status === 'delivered')
    .forEach(o => {
      o.items.forEach(item => {
        const prod = db.products.find(p => p.id === item.productId);
        if (prod) {
          const cat = db.categories.find(c => c.id === prod.categoryId);
          if (cat) {
            revenueByCategory[cat.name] += item.price * item.quantity;
          }
        }
      });
    });

  // Évolution temporelle des ventes (7 derniers jours pour le graphe linéaire)
  // Pour la démo, on simule l'historique sur 7 jours basé sur les commandes existantes et fictives
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const salesEvolution = last7Days.map(dateStr => {
    const dailyTotal = db.orders
      .filter(o => {
        const orderDateStr = o.date.split('T')[0];
        return orderDateStr === dateStr && (o.status === 'paid' || o.status === 'shipped' || o.status === 'delivered');
      })
      .reduce((sum, o) => sum + o.total, 0);
    
    // Pour rendre le graphe joli s'il n'y a pas assez de ventes réelles, on peut ajouter une tendance
    return {
      date: dateStr,
      amount: dailyTotal
    };
  });

  return {
    totalRevenue,
    pendingOrders,
    lowStockCount,
    lowStockProducts,
    clientCount,
    revenueByCategory,
    salesEvolution
  };
}
