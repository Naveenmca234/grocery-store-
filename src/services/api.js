// Local demo backend for deployment without MongoDB, Express, Razorpay, or any server.
// All data is stored in browser localStorage so the React app can be hosted on Netlify/Vercel.

const STORE = {
  users: 'pg_users',
  products: 'pg_products',
  cart: 'pg_cart',
  orders: 'pg_orders',
  wishlist: 'pg_wishlist',
  shoppingLists: 'pg_shopping_lists',
};

const nowId = (prefix = 'id') => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const response = (data) => Promise.resolve({ data });
const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
  return value;
};

const seedProducts = [
  {
    _id: 'p_rice_001',
    name: 'Premium Ponni Rice 5kg',
    category: 'Rice & Grains',
    description: 'High-quality daily-use rice for family meals.',
    price: 420,
    originalPrice: 520,
    stock: 25,
    rating: 4.7,
    isOrganic: false,
    isLocal: true,
    isFreshToday: true,
    imageUrl: '',
    dailyDealRemaining: 6,
    reviews: [{ rating: 5, comment: 'Good quality and fast delivery.' }],
  },
  {
    _id: 'p_dal_001',
    name: 'Toor Dal 1kg',
    category: 'Pulses & Dals',
    description: 'Clean and fresh toor dal for sambar and daily cooking.',
    price: 140,
    originalPrice: 180,
    stock: 32,
    rating: 4.6,
    isOrganic: false,
    isLocal: true,
    isFreshToday: true,
    imageUrl: '',
    dailyDealRemaining: 3,
    reviews: [{ rating: 5, comment: 'Fresh stock.' }],
  },
  {
    _id: 'p_oil_001',
    name: 'Sunflower Oil 1L',
    category: 'Cooking Essentials',
    description: 'Refined sunflower oil suitable for everyday cooking.',
    price: 155,
    stock: 18,
    rating: 4.3,
    isOrganic: false,
    isLocal: false,
    isFreshToday: false,
    imageUrl: '',
  },
  {
    _id: 'p_milk_001',
    name: 'Fresh Milk 500ml',
    category: 'Dairy Products',
    description: 'Fresh packet milk delivered quickly.',
    price: 28,
    stock: 40,
    rating: 4.4,
    isOrganic: false,
    isLocal: true,
    isFreshToday: true,
    imageUrl: '',
  },
  {
    _id: 'p_tomato_001',
    name: 'Tomato 1kg',
    category: 'Vegetables (Daily Use)',
    description: 'Fresh tomatoes sourced locally.',
    price: 45,
    stock: 20,
    rating: 4.2,
    isOrganic: true,
    isLocal: true,
    isFreshToday: true,
    imageUrl: '',
  },
  {
    _id: 'p_apple_001',
    name: 'Apple 1kg',
    category: 'Fruits (Daily Use)',
    description: 'Crisp apples for daily nutrition.',
    price: 210,
    stock: 14,
    rating: 4.5,
    isOrganic: false,
    isLocal: false,
    isFreshToday: true,
    imageUrl: '',
  },
  {
    _id: 'p_biscuit_001',
    name: 'Family Biscuit Pack',
    category: 'Snacks & Biscuits',
    description: 'Value pack snacks for tea time.',
    price: 60,
    stock: 38,
    rating: 4.1,
    isOrganic: false,
    isLocal: false,
    isFreshToday: false,
    imageUrl: '',
  },
  {
    _id: 'p_clean_001',
    name: 'Floor Cleaner 1L',
    category: 'Cleaning & Household',
    description: 'Powerful floor cleaner with fresh fragrance.',
    price: 120,
    stock: 15,
    rating: 4.0,
    isOrganic: false,
    isLocal: false,
    isFreshToday: false,
    imageUrl: '',
  },
];

const seedLists = [
  {
    _id: 'list_monthly',
    name: 'Monthly Grocery Kit',
    description: 'Rice, dal, oil, milk, and vegetables for a small family.',
    icon: '🛒',
    isActive: true,
    products: [
      { productId: seedProducts[0], quantity: 1 },
      { productId: seedProducts[1], quantity: 1 },
      { productId: seedProducts[2], quantity: 1 },
      { productId: seedProducts[3], quantity: 2 },
    ],
  },
  {
    _id: 'list_fresh',
    name: 'Fresh Fruits & Vegetables',
    description: 'Daily-use fresh produce bundle.',
    icon: '🥦',
    isActive: true,
    products: [
      { productId: seedProducts[4], quantity: 1 },
      { productId: seedProducts[5], quantity: 1 },
    ],
  },
];

const ensureSeed = () => {
  if (!localStorage.getItem(STORE.products)) write(STORE.products, seedProducts);
  if (!localStorage.getItem(STORE.shoppingLists)) write(STORE.shoppingLists, seedLists);
  if (!localStorage.getItem(STORE.users)) {
    write(STORE.users, [
      { _id: 'admin_demo', name: 'Admin', email: 'admin@grocery.com', password: 'admin123', phone: '7418317115', role: 'admin' },
      { _id: 'user_demo', name: 'Naveen', email: 'user@grocery.com', password: 'user123', phone: '7418317115', role: 'user' },
    ]);
  }
};
ensureSeed();

const currentUserId = () => JSON.parse(localStorage.getItem('user') || '{}')._id || 'guest';
const getProductsRaw = () => read(STORE.products, seedProducts);
const saveProducts = (products) => write(STORE.products, products);

const getCartRaw = () => {
  const cart = read(`${STORE.cart}_${currentUserId()}`, { items: [], totalItems: 0, totalPrice: 0 });
  return normalizeCart(cart.items || []);
};
const saveCart = (items) => write(`${STORE.cart}_${currentUserId()}`, normalizeCart(items));
const normalizeCart = (items) => {
  const products = getProductsRaw();
  const normalized = (items || [])
    .map((item) => {
      const id = item.productId?._id || item.productId || item._id;
      const product = products.find((p) => p._id === id) || item.productId || item;
      const quantity = Math.max(1, Number(item.quantity || 1));
      const price = Number(product.price || item.price || 0);
      return { productId: product, quantity, price };
    })
    .filter((item) => item.productId && item.productId._id);

  return {
    items: normalized,
    totalItems: normalized.reduce((sum, item) => sum + item.quantity, 0),
    totalPrice: normalized.reduce((sum, item) => sum + item.quantity * item.price, 0),
  };
};

export const authService = {
  login: async (email, password) => {
    const users = read(STORE.users, []);
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) throw new Error('Invalid email or password. Try user@grocery.com / user123');
    const safeUser = { ...user };
    delete safeUser.password;
    return response({ token: `demo-token-${safeUser._id}`, user: safeUser });
  },
  register: async (name, email, password, phone) => {
    const users = read(STORE.users, []);
    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) throw new Error('Email already registered');
    const user = { _id: nowId('user'), name, email, password, phone, role: 'user' };
    write(STORE.users, [...users, user]);
    const safeUser = { ...user };
    delete safeUser.password;
    return response({ token: `demo-token-${safeUser._id}`, user: safeUser });
  },
  registerAdmin: async (name, email, password, phone) => {
    const users = read(STORE.users, []);
    const user = { _id: nowId('admin'), name, email, password, phone, role: 'admin' };
    write(STORE.users, [...users, user]);
    const safeUser = { ...user };
    delete safeUser.password;
    return response({ token: `demo-token-${safeUser._id}`, user: safeUser });
  },
  getCurrentUser: async () => response(JSON.parse(localStorage.getItem('user') || 'null')),
};

export const productService = {
  getProducts: async (category = '', search = '', sortBy = '') => {
    let products = [...getProductsRaw()];
    if (category) products = products.filter((p) => p.category === category);
    if (search) products = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
    if (sortBy === 'price_asc') products.sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') products.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return response(products);
  },
  getProductById: async (id) => response(getProductsRaw().find((p) => p._id === id)),
  getDailyDeals: async () => response(getProductsRaw().filter((p) => p.originalPrice && p.originalPrice > p.price).slice(0, 6)),
};

export const cartService = {
  getCart: async () => response(getCartRaw()),
  addToCart: async (productId, quantity = 1) => {
    const cart = getCartRaw();
    const id = productId?._id || productId;
    const product = getProductsRaw().find((p) => p._id === id);
    if (!product) throw new Error('Product not found');
    const existing = cart.items.find((item) => item.productId._id === id);
    if (existing) existing.quantity += Number(quantity || 1);
    else cart.items.push({ productId: product, quantity: Number(quantity || 1), price: product.price });
    return response(saveCart(cart.items));
  },
  removeFromCart: async (productId) => {
    const id = productId?._id || productId;
    const cart = getCartRaw();
    return response(saveCart(cart.items.filter((item) => item.productId._id !== id)));
  },
  clearCart: async () => response(saveCart([])),
};

export const orderService = {
  createOrder: async (shippingAddress, paymentMethod, notes, paymentDetails = {}) => {
    const cart = getCartRaw();
    if (!cart.items.length) throw new Error('Cart is empty');
    const order = {
      _id: nowId('order'),
      orderId: `PG${Date.now()}`,
      userId: currentUserId(),
      items: cart.items,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentDetails.paymentStatus || (paymentMethod === 'cash_on_delivery' ? 'pending' : 'paid_demo'),
      paymentDetails,
      notes,
      status: 'pending',
      totalAmount: cart.totalPrice,
      createdAt: new Date().toISOString(),
    };
    const orders = read(STORE.orders, []);
    write(STORE.orders, [order, ...orders]);
    saveCart([]);
    return response(order);
  },
  getUserOrders: async () => response(read(STORE.orders, []).filter((o) => o.userId === currentUserId() || currentUserId() === 'admin_demo')),
  getOrderById: async (id) => response(read(STORE.orders, []).find((o) => o._id === id)),
  reorder: async (orderId) => {
    const order = read(STORE.orders, []).find((o) => o._id === orderId);
    if (!order) throw new Error('Order not found');
    saveCart(order.items);
    return response({ addedCount: order.items.length, unavailableItems: [] });
  },
  cancelOrder: async (orderId) => {
    const orders = read(STORE.orders, []).map((o) => (o._id === orderId ? { ...o, status: 'cancelled' } : o));
    write(STORE.orders, orders);
    return response({ success: true });
  },
  getReminders: async () => response([]),
  submitFeedback: async () => response({ success: true }),
  submitProductFeedback: async () => response({ success: true }),
};

export const paymentService = {
  createUpiLink: ({ amount, orderId, note = 'Grocery order' }) => {
    const pa = '7418317115@upi';
    const pn = 'NK Grocery';
    const params = new URLSearchParams({ pa, pn, am: String(amount || 0), cu: 'INR', tn: `${note} ${orderId || ''}` });
    return `upi://pay?${params.toString()}`;
  },
  createRazorpayOrder: async (orderId) => response({ orderId, message: 'Razorpay removed in static demo. Use UPI demo payment.' }),
  verifyRazorpayPayment: async () => response({ success: true }),
};

export const adminService = {
  createProduct: async (productData) => {
    const product = { ...productData, _id: nowId('p'), price: Number(productData.price || 0), stock: Number(productData.stock || 0) };
    saveProducts([product, ...getProductsRaw()]);
    return response(product);
  },
  updateProduct: async (id, productData) => {
    const products = getProductsRaw().map((p) => (p._id === id ? { ...p, ...productData } : p));
    saveProducts(products);
    return response(products.find((p) => p._id === id));
  },
  updateInventory: async (id, stock) => {
    const products = getProductsRaw().map((p) => (p._id === id ? { ...p, stock: Number(stock) } : p));
    saveProducts(products);
    return response(products.find((p) => p._id === id));
  },
  deleteProduct: async (id) => response(saveProducts(getProductsRaw().filter((p) => p._id !== id))),
  toggleOrganic: async (id) => {
    const products = getProductsRaw().map((p) => (p._id === id ? { ...p, isOrganic: !p.isOrganic } : p));
    saveProducts(products);
    return response(products.find((p) => p._id === id));
  },
  toggleLocal: async (id) => {
    const products = getProductsRaw().map((p) => (p._id === id ? { ...p, isLocal: !p.isLocal } : p));
    saveProducts(products);
    return response(products.find((p) => p._id === id));
  },
  toggleFresh: async (id) => {
    const products = getProductsRaw().map((p) => (p._id === id ? { ...p, isFreshToday: !p.isFreshToday } : p));
    saveProducts(products);
    return response(products.find((p) => p._id === id));
  },
  setDailyDeal: async () => response({ success: true }),
  getDailyDeals: async () => productService.getDailyDeals(),
  getAllOrders: async () => response(read(STORE.orders, [])),
  getOrderDetails: async (id) => response(read(STORE.orders, []).find((o) => o._id === id)),
  updateOrderStatus: async (id, status, paymentStatus, trackingNumber, adminNotes, cancellationReason) => {
    const orders = read(STORE.orders, []).map((o) =>
      o._id === id ? { ...o, status, paymentStatus, trackingNumber, adminNotes, cancellationReason } : o
    );
    write(STORE.orders, orders);
    return response(orders.find((o) => o._id === id));
  },
  getUsers: async () => response(read(STORE.users, []).map(({ password, ...u }) => u)),
};

export const shoppingListService = {
  getAllLists: async () => response(read(STORE.shoppingLists, seedLists)),
  getListById: async (listId) => response(read(STORE.shoppingLists, seedLists).find((l) => l._id === listId)),
  addListToCart: async (listId, selectedProducts = []) => {
    const list = read(STORE.shoppingLists, seedLists).find((l) => l._id === listId);
    const productsToAdd = selectedProducts.length ? selectedProducts : list?.products || [];
    for (const item of productsToAdd) await cartService.addToCart(item.productId?._id || item.productId, item.quantity || 1);
    return response(getCartRaw());
  },
};

export const adminShoppingListService = {
  getAllLists: shoppingListService.getAllLists,
  getListById: shoppingListService.getListById,
  createList: async (listData) => {
    const lists = read(STORE.shoppingLists, seedLists);
    const list = { ...listData, _id: nowId('list'), products: [], isActive: true };
    write(STORE.shoppingLists, [list, ...lists]);
    return response(list);
  },
  updateList: async (id, data) => {
    const lists = read(STORE.shoppingLists, seedLists).map((l) => (l._id === id ? { ...l, ...data } : l));
    write(STORE.shoppingLists, lists);
    return response(lists.find((l) => l._id === id));
  },
  deleteList: async (id) => response(write(STORE.shoppingLists, read(STORE.shoppingLists, seedLists).filter((l) => l._id !== id))),
  addProduct: async () => response({ success: true }),
  removeProduct: async () => response({ success: true }),
  toggleActive: async (id) => {
    const lists = read(STORE.shoppingLists, seedLists).map((l) => (l._id === id ? { ...l, isActive: !l.isActive } : l));
    write(STORE.shoppingLists, lists);
    return response(lists.find((l) => l._id === id));
  },
};

export const wishlistService = {
  getWishlist: async () => {
    const ids = read(`${STORE.wishlist}_${currentUserId()}`, []);
    const products = ids.map((id) => ({ productId: getProductsRaw().find((p) => p._id === id) })).filter((x) => x.productId);
    return response({ products });
  },
  addToWishlist: async (productId) => {
    const id = productId?._id || productId;
    const ids = new Set(read(`${STORE.wishlist}_${currentUserId()}`, []));
    ids.add(id);
    write(`${STORE.wishlist}_${currentUserId()}`, [...ids]);
    return wishlistService.getWishlist();
  },
  removeFromWishlist: async (productId) => {
    const id = productId?._id || productId;
    write(`${STORE.wishlist}_${currentUserId()}`, read(`${STORE.wishlist}_${currentUserId()}`, []).filter((x) => x !== id));
    return wishlistService.getWishlist();
  },
  checkInWishlist: async (productId) => response({ inWishlist: read(`${STORE.wishlist}_${currentUserId()}`, []).includes(productId) }),
  clearWishlist: async () => response(write(`${STORE.wishlist}_${currentUserId()}`, [])),
};

const api = {
  get: async () => response([]),
  post: async () => response({ success: true }),
  put: async () => response({ success: true }),
  patch: async () => response({ success: true }),
  delete: async () => response({ success: true }),
};

export default api;
