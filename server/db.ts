import fs from 'fs';
import path from 'path';
import { User, Product, Order, Coupon, AdminStats, OrderStatus, ProductReview, TrackingStep } from '../src/types.js';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'store_db.json');

interface Schema {
  users: User[];
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  categories: string[];
}

const INITIAL_CATEGORIES = [
  'Electronics',
  'Audio & Sound',
  'Apparel & Fashion',
  'Home & Workspace',
  'Accessories & Gear',
  'Smart Lifestyle'
];

const INITIAL_COUPONS: Coupon[] = [
  {
    code: 'WELCOME10',
    discountType: 'fixed',
    discountValue: 10,
    minSpend: 40,
    description: '$10 off orders above $40'
  },
  {
    code: 'SUMMER20',
    discountType: 'percentage',
    discountValue: 20,
    minSpend: 50,
    description: '20% off all catalog items'
  },
  {
    code: 'FREESHIP',
    discountType: 'fixed',
    discountValue: 15,
    minSpend: 30,
    description: 'Free expedited shipping discount ($15 value)'
  }
];

const INITIAL_USERS: User[] = [
  {
    id: 'usr_admin_01',
    name: 'Sarah Chen (Store Admin)',
    email: 'admin@store.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString()
  },
  {
    id: 'usr_customer_01',
    name: 'Alex Rivera',
    email: 'alex@example.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString()
  },
  {
    id: 'usr_customer_02',
    name: 'Elena Rostova',
    email: 'elena@example.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString()
  }
];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_01',
    title: 'AuraStudio Pro Active Noise Cancelling Headphones',
    description: 'Engineered with custom 40mm beryllium drivers, 3-level hybrid active noise cancellation, high-res LDAC streaming, and 48-hour continuous battery life with quick USB-C charging.',
    price: 249.99,
    originalPrice: 299.99,
    category: 'Audio & Sound',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&auto=format&fit=crop&q=80'
    ],
    stock: 28,
    rating: 4.9,
    reviewCount: 142,
    featured: true,
    specs: {
      'Driver Size': '40mm Custom Titanium/Beryllium',
      'Battery Life': '48 Hours (ANC On)',
      'Connectivity': 'Bluetooth 5.3 / 3.5mm Aux / USB Audio',
      'Weight': '250g',
      'Warranty': '2 Years Comprehensive'
    },
    tags: ['Best Seller', 'ANC', 'Hi-Res Audio', 'Wireless'],
    reviews: [
      {
        id: 'rev_01',
        userId: 'usr_customer_01',
        userName: 'Alex Rivera',
        rating: 5,
        comment: 'Unbelievable soundstage and noise isolation. Took them on a 10-hour flight and forgot I was in the air.',
        createdAt: new Date(Date.now() - 3 * 86400000).toISOString()
      },
      {
        id: 'rev_02',
        userId: 'usr_customer_02',
        userName: 'Elena Rostova',
        rating: 5,
        comment: 'The build quality is sleek, metallic, and comfortable for all-day coding sessions.',
        createdAt: new Date(Date.now() - 6 * 86400000).toISOString()
      }
    ],
    createdAt: new Date(Date.now() - 25 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: 'prod_02',
    title: 'Horizon Mechanical Ergonomic Split Keyboard',
    description: 'Precision CNC-anodized aluminum frame, hot-swappable lubricated linear switches, OLED status cluster, and programmable QMK/VIA keymaps with customizable RGB underglow.',
    price: 189.50,
    originalPrice: 219.00,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&auto=format&fit=crop&q=80'
    ],
    stock: 14,
    rating: 4.8,
    reviewCount: 89,
    featured: true,
    specs: {
      'Layout': '75% Compact Ergonomic',
      'Switches': 'Gateron Oil King (Factory Lubed)',
      'Keycaps': 'PBT Double-Shot OEM Profile',
      'Connection': 'Tri-mode (2.4GHz / BT 5.2 / Type-C)',
      'Battery': '4000mAh Lithium Ion'
    },
    tags: ['Mechanical', 'Hot-Swap', 'Ergonomic', 'RGB'],
    reviews: [
      {
        id: 'rev_03',
        userId: 'usr_customer_01',
        userName: 'Alex Rivera',
        rating: 5,
        comment: 'Instant upgrade for typing comfort. The wrist posture relief is immediate.',
        createdAt: new Date(Date.now() - 4 * 86400000).toISOString()
      }
    ],
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString()
  },
  {
    id: 'prod_03',
    title: 'Minimalist Artisan Waterproof Roll-Top Backpack',
    description: 'Crafted from 1000D recycled Cordura ballistic fabric with YKK AquaGuard zippers, magnetic Fidlock buckle closure, and dedicated padded 16-inch laptop cocoon.',
    price: 129.00,
    originalPrice: 159.00,
    category: 'Accessories & Gear',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
    stock: 35,
    rating: 4.7,
    reviewCount: 64,
    featured: true,
    specs: {
      'Capacity': '22L - 28L Expandable',
      'Laptop Compartment': 'Up to 16" MacBook Pro / ThinkPad',
      'Material': '100% Recycled 1000D Cordura Nylon',
      'Weatherproofing': 'IPX5 Water Resistant',
      'Weight': '820g'
    },
    tags: ['Travel', 'Waterproof', 'Sustainable', 'Everyday Carry'],
    reviews: [],
    createdAt: new Date(Date.now() - 18 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString()
  },
  {
    id: 'prod_04',
    title: 'Vanguard Automatic Chronograph Minimalist Watch',
    description: 'Japanese Miyota automatic mechanical movement, scratch-resistant double-domed sapphire crystal, 316L stainless steel case, and genuine Italian vegetable-tanned leather strap.',
    price: 299.00,
    originalPrice: 380.00,
    category: 'Apparel & Fashion',
    imageUrl: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
    stock: 8,
    rating: 4.9,
    reviewCount: 52,
    featured: true,
    specs: {
      'Movement': 'Automatic Miyota 9015 (28,800 bph)',
      'Case Diameter': '40mm',
      'Glass': 'AR-Coated Sapphire Crystal',
      'Water Resistance': '10 ATM (100m)',
      'Strap Width': '20mm Quick Release'
    },
    tags: ['Luxury', 'Automatic', 'Sapphire', 'Stainless Steel'],
    reviews: [],
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 86400000).toISOString()
  },
  {
    id: 'prod_05',
    title: 'Lumina Smart Ambient Light Bar with Camera Sync',
    description: 'Dynamic color-calibrated screen backlighting bar that monitors monitor pixels with an ultra-wide sensor, casting responsive bias lighting to reduce eye strain.',
    price: 89.99,
    originalPrice: 110.00,
    category: 'Home & Workspace',
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80',
    stock: 42,
    rating: 4.6,
    reviewCount: 97,
    featured: false,
    specs: {
      'Color Range': '16 Million RGBIC Colors + 2700K-6500K White',
      'Brightness': '600 Lumens',
      'Control': 'App / Touch Bar / Voice (HomeKit & Google)',
      'Power': 'USB Type-C 15W'
    },
    tags: ['Smart Home', 'Workspace', 'RGB', 'Productivity'],
    reviews: [],
    createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 86400000).toISOString()
  },
  {
    id: 'prod_06',
    title: 'Nomad Stainless Insulated Pour-Over Thermal Carafe',
    description: 'Double-walled vacuum insulated chamber maintaining 92°C brew temperature for 6 hours with integrated reusable laser-etched micro-mesh stainless steel filter.',
    price: 54.00,
    originalPrice: 65.00,
    category: 'Smart Lifestyle',
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80',
    stock: 3, // low stock test
    rating: 4.7,
    reviewCount: 38,
    featured: false,
    specs: {
      'Volume': '800ml / 27 fl oz',
      'Insulation Duration': 'Hot 6 hrs / Cold 14 hrs',
      'Filter': 'Laser-cut 304 Stainless Steel',
      'Handle': 'Solid Natural Walnut Wood'
    },
    tags: ['Coffee', 'Lifestyle', 'Eco-Friendly', 'Kitchen'],
    reviews: [],
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: 'prod_07',
    title: 'AeroGlide Ultra-Light Magnesium Gaming Mouse',
    description: 'Exoskeleton honeycomb shell weighing just 49 grams, PAW3395 26,000 DPI optical sensor, optical switches rated for 90 million clicks, and zero-lag 4000Hz polling rate.',
    price: 109.99,
    originalPrice: 139.99,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80',
    stock: 19,
    rating: 4.8,
    reviewCount: 110,
    featured: false,
    specs: {
      'Weight': '49g Featherweight',
      'Sensor': 'PixArt PAW3395 Optical',
      'Max DPI': '26,000 DPI',
      'Polling Rate': 'Up to 4000Hz Wireless',
      'Battery': '80 Hours per Charge'
    },
    tags: ['Gaming', 'Ultralight', 'Wireless', 'Esports'],
    reviews: [],
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString()
  },
  {
    id: 'prod_08',
    title: 'Terraform Solid Walnut Desk Shelf & Organizer',
    description: 'Hand-finished American walnut with satin lacquer finish, brushed aluminum risers with cork feet, and integrated cork charging dock groove.',
    price: 145.00,
    originalPrice: 175.00,
    category: 'Home & Workspace',
    imageUrl: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&auto=format&fit=crop&q=80',
    stock: 22,
    rating: 4.9,
    reviewCount: 77,
    featured: true,
    specs: {
      'Dimensions': '105cm x 23cm x 11cm',
      'Load Capacity': 'Up to 35kg (Dual Monitors)',
      'Wood Source': 'FSC-Certified Solid American Walnut',
      'Under-Shelf Clearance': '8.5cm for Keyboard Storage'
    },
    tags: ['Workspace', 'Woodcraft', 'Ergonomic', 'Desk Setup'],
    reviews: [],
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString()
  }
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-849201',
    userId: 'usr_customer_01',
    userEmail: 'alex@example.com',
    userName: 'Alex Rivera',
    items: [
      {
        productId: 'prod_01',
        title: 'AuraStudio Pro Active Noise Cancelling Headphones',
        price: 249.99,
        quantity: 1,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        category: 'Audio & Sound'
      },
      {
        productId: 'prod_05',
        title: 'Lumina Smart Ambient Light Bar with Camera Sync',
        price: 89.99,
        quantity: 1,
        imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80',
        category: 'Home & Workspace'
      }
    ],
    shippingAddress: {
      fullName: 'Alex Rivera',
      street: '742 Evergreen Terrace, Apt 4B',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94107',
      country: 'United States',
      phone: '+1 (555) 234-8901'
    },
    shippingMethod: 'express',
    shippingCost: 15.00,
    paymentMethod: 'card',
    paymentStatus: 'paid',
    subtotal: 339.98,
    discountAmount: 20.00,
    couponCode: 'SUMMER20',
    tax: 27.20,
    total: 362.18,
    status: 'shipped',
    trackingNumber: 'FDX-993821044',
    carrier: 'FedEx Express Courier',
    estimatedDelivery: new Date(Date.now() + 2 * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    timeline: [
      {
        status: 'pending',
        title: 'Order Placed & Payment Verified',
        description: 'Payment authorized successfully via Visa ending in 4242.',
        timestamp: new Date(Date.now() - 2 * 86400000).toLocaleString(),
        completed: true
      },
      {
        status: 'processing',
        title: 'Package Packed & Quality Checked',
        description: 'Items gathered, serialized, and sealed in eco-cushioned packaging at Regional Fulfillment Hub.',
        timestamp: new Date(Date.now() - 1.5 * 86400000).toLocaleString(),
        completed: true
      },
      {
        status: 'shipped',
        title: 'Dispatched with Carrier',
        description: 'Package picked up by FedEx Express Courier. Tracking ID: FDX-993821044.',
        timestamp: new Date(Date.now() - 0.5 * 86400000).toLocaleString(),
        completed: true,
        current: true
      },
      {
        status: 'delivered',
        title: 'Out for Final Delivery',
        description: 'Courier delivery vehicle dispatched to your destination address.',
        timestamp: 'Estimated ' + new Date(Date.now() + 2 * 86400000).toLocaleDateString(),
        completed: false
      }
    ],
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 0.5 * 86400000).toISOString()
  },
  {
    id: 'ORD-721094',
    userId: 'usr_customer_02',
    userEmail: 'elena@example.com',
    userName: 'Elena Rostova',
    items: [
      {
        productId: 'prod_02',
        title: 'Horizon Mechanical Ergonomic Split Keyboard',
        price: 189.50,
        quantity: 1,
        imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
        category: 'Electronics'
      }
    ],
    shippingAddress: {
      fullName: 'Elena Rostova',
      street: '120 Market Street, Suite 900',
      city: 'Seattle',
      state: 'WA',
      zipCode: '98101',
      country: 'United States',
      phone: '+1 (555) 987-6543'
    },
    shippingMethod: 'standard',
    shippingCost: 0,
    paymentMethod: 'apple_pay',
    paymentStatus: 'paid',
    subtotal: 189.50,
    discountAmount: 10.00,
    couponCode: 'WELCOME10',
    tax: 15.16,
    total: 194.66,
    status: 'delivered',
    trackingNumber: 'UPS-771829031',
    carrier: 'UPS Ground',
    estimatedDelivery: new Date(Date.now() - 1 * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    timeline: [
      {
        status: 'pending',
        title: 'Order Placed & Payment Verified',
        description: 'Payment authorized via Apple Pay.',
        timestamp: new Date(Date.now() - 6 * 86400000).toLocaleString(),
        completed: true
      },
      {
        status: 'processing',
        title: 'Order Processed & Packaged',
        description: 'Inspected and packaged at Seattle Distribution Center.',
        timestamp: new Date(Date.now() - 5 * 86400000).toLocaleString(),
        completed: true
      },
      {
        status: 'shipped',
        title: 'Shipped via UPS',
        description: 'Departed sorting facility with UPS tracking UPS-771829031.',
        timestamp: new Date(Date.now() - 3 * 86400000).toLocaleString(),
        completed: true
      },
      {
        status: 'delivered',
        title: 'Delivered to Recipient',
        description: 'Signed and left at front desk reception by courier.',
        timestamp: new Date(Date.now() - 1 * 86400000).toLocaleString(),
        completed: true,
        current: true
      }
    ],
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString()
  }
];

class Database {
  private schema: Schema;

  constructor() {
    this.schema = this.loadData();
  }

  private loadData(): Schema {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const content = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(content);
        if (parsed.products && parsed.users && parsed.orders) {
          return parsed;
        }
      }
    } catch (err) {
      console.error('Error loading DB file, restoring defaults:', err);
    }

    const defaultData: Schema = {
      users: INITIAL_USERS,
      products: INITIAL_PRODUCTS,
      orders: INITIAL_ORDERS,
      coupons: INITIAL_COUPONS,
      categories: INITIAL_CATEGORIES
    };
    this.saveData(defaultData);
    return defaultData;
  }

  private saveData(data?: Schema) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(data || this.schema, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving DB file:', err);
    }
  }

  // --- Users ---
  getUsers(): User[] {
    return this.schema.users;
  }

  getUserById(id: string): User | undefined {
    return this.schema.users.find(u => u.id === id);
  }

  getUserByEmail(email: string): User | undefined {
    return this.schema.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  createUser(user: Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      ...user,
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString()
    };
    this.schema.users.push(newUser);
    this.saveData();
    return newUser;
  }

  // --- Products ---
  getProducts(params?: {
    category?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    inStockOnly?: boolean;
    sort?: 'featured' | 'price_asc' | 'price_desc' | 'rating' | 'newest';
  }): Product[] {
    let list = [...this.schema.products];

    if (params?.category && params.category !== 'All') {
      list = list.filter(p => p.category.toLowerCase() === params.category!.toLowerCase());
    }

    if (params?.search) {
      const q = params.search.toLowerCase().trim();
      list = list.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags?.some(t => t.toLowerCase().includes(q))
      );
    }

    if (params?.minPrice !== undefined) {
      list = list.filter(p => p.price >= params.minPrice!);
    }

    if (params?.maxPrice !== undefined && params.maxPrice > 0) {
      list = list.filter(p => p.price <= params.maxPrice!);
    }

    if (params?.inStockOnly) {
      list = list.filter(p => p.stock > 0);
    }

    if (params?.sort) {
      switch (params.sort) {
        case 'price_asc':
          list.sort((a, b) => a.price - b.price);
          break;
        case 'price_desc':
          list.sort((a, b) => b.price - a.price);
          break;
        case 'rating':
          list.sort((a, b) => b.rating - a.rating);
          break;
        case 'newest':
          list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          break;
        case 'featured':
        default:
          list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
          break;
      }
    }

    return list;
  }

  getProductById(id: string): Product | undefined {
    return this.schema.products.find(p => p.id === id);
  }

  createProduct(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'rating' | 'reviewCount' | 'reviews'>): Product {
    const newProduct: Product = {
      ...data,
      id: `prod_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      rating: 5.0,
      reviewCount: 0,
      reviews: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.schema.products.unshift(newProduct);
    if (!this.schema.categories.includes(newProduct.category)) {
      this.schema.categories.push(newProduct.category);
    }
    this.saveData();
    return newProduct;
  }

  updateProduct(id: string, data: Partial<Product>): Product | undefined {
    const idx = this.schema.products.findIndex(p => p.id === id);
    if (idx === -1) return undefined;

    this.schema.products[idx] = {
      ...this.schema.products[idx],
      ...data,
      updatedAt: new Date().toISOString()
    };
    if (data.category && !this.schema.categories.includes(data.category)) {
      this.schema.categories.push(data.category);
    }
    this.saveData();
    return this.schema.products[idx];
  }

  deleteProduct(id: string): boolean {
    const initialLen = this.schema.products.length;
    this.schema.products = this.schema.products.filter(p => p.id !== id);
    const deleted = this.schema.products.length < initialLen;
    if (deleted) {
      this.saveData();
    }
    return deleted;
  }

  addProductReview(productId: string, review: Omit<ProductReview, 'id' | 'createdAt'>): Product | undefined {
    const product = this.getProductById(productId);
    if (!product) return undefined;

    const newRev: ProductReview = {
      ...review,
      id: `rev_${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    const currentReviews = product.reviews || [];
    const updatedReviews = [newRev, ...currentReviews];
    const avgRating = Number((updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length).toFixed(1));

    return this.updateProduct(productId, {
      reviews: updatedReviews,
      reviewCount: updatedReviews.length,
      rating: avgRating
    });
  }

  // --- Categories ---
  getCategories(): { name: string; count: number }[] {
    const counts: Record<string, number> = {};
    for (const p of this.schema.products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return this.schema.categories.map(c => ({
      name: c,
      count: counts[c] || 0
    }));
  }

  // --- Coupons ---
  getCoupon(code: string): Coupon | undefined {
    return this.schema.coupons.find(c => c.code.toUpperCase() === code.trim().toUpperCase());
  }

  // --- Orders ---
  getOrders(userId?: string, role?: string): Order[] {
    if (role === 'admin') {
      return [...this.schema.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    if (userId) {
      return this.schema.orders
        .filter(o => o.userId === userId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return [];
  }

  getOrderById(id: string): Order | undefined {
    return this.schema.orders.find(o => o.id.toLowerCase() === id.toLowerCase());
  }

  createOrder(orderData: Omit<Order, 'id' | 'timeline' | 'createdAt' | 'updatedAt' | 'estimatedDelivery'>): Order {
    const id = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date();
    const estDeliveryDate = new Date(now.getTime() + (orderData.shippingMethod === 'express' ? 2 : 4) * 86400000);

    // Deduct inventory stock
    for (const item of orderData.items) {
      const prod = this.getProductById(item.productId);
      if (prod) {
        const newStock = Math.max(0, prod.stock - item.quantity);
        this.updateProduct(prod.id, { stock: newStock });
      }
    }

    const timeline: TrackingStep[] = [
      {
        status: 'pending',
        title: 'Order Placed & Payment Authorized',
        description: `Order successfully registered and verified. Payment via ${orderData.paymentMethod.toUpperCase()} received.`,
        timestamp: now.toLocaleString(),
        completed: true,
        current: true
      },
      {
        status: 'processing',
        title: 'Preparing & Quality Verification',
        description: 'Order sent to fulfillment warehouse for picking, barcode scanning, and protective packaging.',
        timestamp: 'Estimated soon',
        completed: false
      },
      {
        status: 'shipped',
        title: 'Handed to Carrier',
        description: 'Carrier pickup and dispatch from regional fulfillment hub.',
        timestamp: 'Pending dispatch',
        completed: false
      },
      {
        status: 'delivered',
        title: 'Out for Final Delivery',
        description: 'Courier route scheduled for direct doorstep delivery.',
        timestamp: `Estimated by ${estDeliveryDate.toLocaleDateString()}`,
        completed: false
      }
    ];

    const newOrder: Order = {
      ...orderData,
      id,
      timeline,
      estimatedDelivery: estDeliveryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    };

    this.schema.orders.unshift(newOrder);
    this.saveData();
    return newOrder;
  }

  updateOrderStatus(orderId: string, status: OrderStatus, trackingNumber?: string, carrier?: string, note?: string): Order | undefined {
    const order = this.getOrderById(orderId);
    if (!order) return undefined;

    const now = new Date();
    order.status = status;
    order.updatedAt = now.toISOString();

    if (trackingNumber) order.trackingNumber = trackingNumber;
    if (carrier) order.carrier = carrier;
    if (note) order.adminNotes = note;

    // Update timeline steps based on status
    const statusOrder: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered'];
    const currentIdx = statusOrder.indexOf(status);

    if (status === 'cancelled') {
      order.timeline.push({
        status: 'cancelled',
        title: 'Order Cancelled',
        description: note || 'The order has been cancelled and funds refunded.',
        timestamp: now.toLocaleString(),
        completed: true,
        current: true
      });
      // Restore stock
      for (const item of order.items) {
        const prod = this.getProductById(item.productId);
        if (prod) {
          this.updateProduct(prod.id, { stock: prod.stock + item.quantity });
        }
      }
    } else if (currentIdx !== -1) {
      order.timeline = order.timeline.map((step, idx) => {
        const isCompleted = idx <= currentIdx;
        const isCurrent = idx === currentIdx;
        let ts = step.timestamp;
        if (isCurrent && (!ts || ts.startsWith('Estimated') || ts.startsWith('Pending'))) {
          ts = now.toLocaleString();
        }
        let desc = step.description;
        if (step.status === 'shipped' && order.trackingNumber) {
          desc = `Dispatched with ${order.carrier || 'Express Delivery'}. Tracking ID: ${order.trackingNumber}`;
        }
        return {
          ...step,
          completed: isCompleted,
          current: isCurrent,
          timestamp: ts,
          description: desc
        };
      });
    }

    this.saveData();
    return order;
  }

  cancelOrder(orderId: string, reason?: string): Order | undefined {
    const order = this.getOrderById(orderId);
    if (!order) return undefined;
    if (order.status === 'delivered') return undefined;

    return this.updateOrderStatus(orderId, 'cancelled', undefined, undefined, reason || 'Customer requested order cancellation');
  }

  // --- Admin Analytics ---
  getAdminStats(): AdminStats {
    const totalRevenue = this.schema.orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0);

    const totalOrders = this.schema.orders.length;
    const totalProducts = this.schema.products.length;
    const totalCustomers = this.schema.users.filter(u => u.role === 'user').length;
    const pendingOrders = this.schema.orders.filter(o => o.status === 'pending' || o.status === 'processing').length;
    const lowStockCount = this.schema.products.filter(p => p.stock <= 5).length;

    // Category distribution
    const catMap: Record<string, { count: number; value: number }> = {};
    for (const p of this.schema.products) {
      if (!catMap[p.category]) {
        catMap[p.category] = { count: 0, value: 0 };
      }
      catMap[p.category].count += 1;
      catMap[p.category].value += p.price * p.stock;
    }

    const categoryDistribution = Object.entries(catMap).map(([category, data]) => ({
      category,
      count: data.count,
      value: Math.round(data.value)
    }));

    // Generate recent 7 days sales data
    const salesByDay = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const dayOrders = this.schema.orders.filter(o => {
        const od = new Date(o.createdAt);
        return od.toDateString() === d.toDateString() && o.status !== 'cancelled';
      });
      return {
        date: dateStr,
        orders: dayOrders.length,
        revenue: Math.round(dayOrders.reduce((sum, o) => sum + o.total, 0))
      };
    });

    return {
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalOrders,
      totalProducts,
      totalCustomers,
      pendingOrders,
      lowStockCount,
      recentOrders: this.schema.orders.slice(0, 5),
      salesByDay,
      categoryDistribution
    };
  }

  // --- Reset Database to Seed ---
  resetToDefaults() {
    this.schema = {
      users: INITIAL_USERS,
      products: INITIAL_PRODUCTS,
      orders: INITIAL_ORDERS,
      coupons: INITIAL_COUPONS,
      categories: INITIAL_CATEGORIES
    };
    this.saveData();
    return true;
  }
}

export const db = new Database();
