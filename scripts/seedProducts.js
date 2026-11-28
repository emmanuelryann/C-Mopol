import 'dotenv/config';
import mongoose from 'mongoose';
import Product from '../src/models/product.js';
import Category from '../src/models/category.js';

const SEED_PRODUCTS = [
  // ── CHARGERS ─────────────────────────────────────────────────────────────
  {
    categorySlug: 'chargers',
    name: 'Oraimo Fast Charger (20W, Type-C)',
    slug: 'oraimo-fast-charger-20w-type-c',
    description: 'High-speed 20W USB-C wall charger with AniFast smart technology. Compact and portable.',
    price: 80,
    compareAtPrice: 100,
    images: ['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80'],
    stock: 45,
    isPreOrder: false,
    sku: 'CHG-ORA-20W',
  },
  {
    categorySlug: 'chargers',
    name: 'Samsung 25W Charger (Type-C)',
    slug: 'samsung-25w-charger-type-c',
    description: 'Original Samsung Super Fast Charging 25W USB-C power adapter.',
    price: 120,
    compareAtPrice: 140,
    images: ['https://images.unsplash.com/photo-1622445262464-84b1456045b6?auto=format&fit=crop&w=600&q=80'],
    stock: 30,
    isPreOrder: false,
    sku: 'CHG-SAM-25W',
  },
  {
    categorySlug: 'chargers',
    name: 'Oraimo Car Charger (Dual USB)',
    slug: 'oraimo-car-charger-dual-usb',
    description: 'Ultra-compact dual port USB fast car charger with soft LED glow ring.',
    price: 60,
    images: ['https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80'],
    stock: 50,
    isPreOrder: false,
    sku: 'CHG-ORA-CAR',
  },
  {
    categorySlug: 'chargers',
    name: 'Infinix 18W Charger (Type-C)',
    slug: 'infinix-18w-charger-type-c',
    description: 'Official Infinix 18W fast charging power adapter with multi-protection system.',
    price: 70,
    images: ['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80'],
    stock: 25,
    isPreOrder: false,
    sku: 'CHG-INF-18W',
  },
  {
    categorySlug: 'chargers',
    name: 'Anker 30W Charger (USB-C + USB-A)',
    slug: 'anker-30w-charger-usb-c-usb-a',
    description: 'Next-gen GaN II dual port fast wall charger. Charges iPhone, Samsung, and MacBook Air.',
    price: 150,
    images: ['https://images.unsplash.com/photo-1622445262464-84b1456045b6?auto=format&fit=crop&w=600&q=80'],
    stock: 0,
    isPreOrder: true, // Example pre-order item as seen in screenshot!
    sku: 'CHG-ANK-30W-PRE',
  },
  {
    categorySlug: 'chargers',
    name: 'Wireless Charger Pad (15W)',
    slug: 'wireless-charger-pad-15w',
    description: 'Qi-certified 15W ultra-slim fast wireless charging pad with non-slip silicone base.',
    price: 130,
    images: ['https://images.unsplash.com/photo-1622445262464-84b1456045b6?auto=format&fit=crop&w=600&q=80'],
    stock: 18,
    isPreOrder: false,
    sku: 'CHG-WIR-15W',
  },
  {
    categorySlug: 'chargers',
    name: 'Oraimo 65W GaN Charger (USB-C)',
    slug: 'oraimo-65w-gan-charger-usb-c',
    description: 'High power GaN 65W ultra-compact charger for laptops, tablets, and flagship phones.',
    price: 180,
    images: ['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80'],
    stock: 20,
    isPreOrder: false,
    sku: 'CHG-ORA-65W',
  },
  {
    categorySlug: 'chargers',
    name: 'Samsung Super Fast Charger (45W)',
    slug: 'samsung-super-fast-charger-45w',
    description: 'Original Samsung 45W Super Fast Charger 2.0 with 5A Type-C to Type-C cable.',
    price: 200,
    images: ['https://images.unsplash.com/photo-1622445262464-84b1456045b6?auto=format&fit=crop&w=600&q=80'],
    stock: 15,
    isPreOrder: false,
    sku: 'CHG-SAM-45W',
  },

  // ── AUDIO ────────────────────────────────────────────────────────────────
  {
    categorySlug: 'audio',
    name: 'Oraimo FreePods 4',
    slug: 'oraimo-freepods-4',
    description: 'True Wireless Stereo earbuds with Active Noise Cancellation (ANC), Transparency mode, 32 hours playtime, and Oraimo Sound App support.',
    price: 320,
    compareAtPrice: 420,
    images: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80'],
    stock: 60,
    isPreOrder: false,
    sku: 'AUD-ORA-FP4',
  },
  {
    categorySlug: 'audio',
    name: 'Wireless Headphones (Over-Ear)',
    slug: 'wireless-headphones-over-ear',
    description: 'Premium over-ear wireless Bluetooth headphones with deep bass, memory foam ear cups, and 40h battery life.',
    price: 350,
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'],
    stock: 22,
    isPreOrder: false,
    sku: 'AUD-OVR-350',
  },
  {
    categorySlug: 'audio',
    name: 'Oraimo AirPods Pro Wireless Earbuds',
    slug: 'oraimo-airpods-pro-wireless-earbuds',
    description: 'Crystal-clear voice calls with 4-mic environmental noise cancellation and instant auto-pairing.',
    price: 320,
    images: ['https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=600&q=80'],
    stock: 40,
    isPreOrder: false,
    sku: 'AUD-ORA-AIRPRO',
  },
  {
    categorySlug: 'audio',
    name: 'JBL Go 3 Portable Bluetooth Speaker',
    slug: 'jbl-go-3-portable-bluetooth-speaker',
    description: 'Waterproof and dustproof IP67 ultra-compact wireless speaker with punchy JBL Pro Sound.',
    price: 280,
    images: ['https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=600&q=80'],
    stock: 15,
    isPreOrder: false,
    sku: 'AUD-JBL-GO3',
  },

  // ── CABLES ───────────────────────────────────────────────────────────────
  {
    categorySlug: 'cables',
    name: 'USB-C Cable 1m (Fast Charging)',
    slug: 'usb-c-cable-1m-fast-charging',
    description: 'Reinforced nylon-braided USB-C to USB-A cable supporting up to 3A fast charging and 480Mbps data sync.',
    price: 45,
    images: ['https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=600&q=80'],
    stock: 120,
    isPreOrder: false,
    sku: 'CAB-USBC-1M',
  },
  {
    categorySlug: 'cables',
    name: 'Type-C to USB-C Cable (2m)',
    slug: 'type-c-to-usb-c-cable-2m',
    description: 'Heavy-duty 100W PD Type-C to Type-C cable with E-marker chip. Compatible with laptops, tablets, and phones.',
    price: 50,
    images: ['https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=600&q=80'],
    stock: 85,
    isPreOrder: false,
    sku: 'CAB-C2C-2M',
  },
  {
    categorySlug: 'cables',
    name: 'Lightning to USB Cable (1m)',
    slug: 'lightning-to-usb-cable-1m',
    description: 'MFi-certified Lightning cable for iPhone, iPad, and iPod with durable strain relief.',
    price: 40,
    images: ['https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=600&q=80'],
    stock: 75,
    isPreOrder: false,
    sku: 'CAB-LGT-1M',
  },
  {
    categorySlug: 'cables',
    name: 'Braided 3-in-1 Fast Charging Cable',
    slug: 'braided-3-in-1-fast-charging-cable',
    description: 'Universal 3-in-1 charging cable equipped with Micro-USB, Lightning, and Type-C connectors.',
    price: 65,
    images: ['https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=600&q=80'],
    stock: 60,
    isPreOrder: false,
    sku: 'CAB-3IN1-65',
  },

  // ── POWER BANKS ──────────────────────────────────────────────────────────
  {
    categorySlug: 'power-banks',
    name: 'Oraimo Power Bank 20000mAh',
    slug: 'oraimo-power-bank-20000mah',
    description: 'Massive 20000mAh capacity with dual fast charging outputs, LED battery display, and multi-protection safety.',
    price: 180,
    compareAtPrice: 220,
    images: ['https://images.unsplash.com/photo-1609592424364-a6c6e3dca16e?auto=format&fit=crop&w=600&q=80'],
    stock: 55,
    isPreOrder: false,
    sku: 'PB-ORA-20K',
  },
  {
    categorySlug: 'power-banks',
    name: 'Anker PowerCore 10000mAh',
    slug: 'anker-powercore-10000mah',
    description: 'One of the smallest and lightest 10000mAh ultra-compact portable chargers with PowerIQ technology.',
    price: 140,
    images: ['https://images.unsplash.com/photo-1609592424364-a6c6e3dca16e?auto=format&fit=crop&w=600&q=80'],
    stock: 35,
    isPreOrder: false,
    sku: 'PB-ANK-10K',
  },
  {
    categorySlug: 'power-banks',
    name: 'Wireless Magnetic Power Bank 10000mAh',
    slug: 'wireless-magnetic-power-bank-10000mah',
    description: 'MagSafe-compatible snap-on wireless portable power bank with foldable kickstand.',
    price: 210,
    images: ['https://images.unsplash.com/photo-1609592424364-a6c6e3dca16e?auto=format&fit=crop&w=600&q=80'],
    stock: 20,
    isPreOrder: false,
    sku: 'PB-MAG-10K',
  },

  // ── STORAGE ──────────────────────────────────────────────────────────────
  {
    categorySlug: 'storage',
    name: 'SanDisk Ultra 64GB MicroSD Card',
    slug: 'sandisk-ultra-64gb-microsd-card',
    description: 'Up to 120MB/s read speeds, Class 10, U1, A1 rated for smooth Full HD video and faster app performance.',
    price: 60,
    images: ['https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=600&q=80'],
    stock: 90,
    isPreOrder: false,
    sku: 'STR-SD-64G',
  },
  {
    categorySlug: 'storage',
    name: 'SanDisk Ultra Dual Drive USB-C 128GB',
    slug: 'sandisk-ultra-dual-drive-usb-c-128gb',
    description: '2-in-1 flash drive with reversible USB Type-C and traditional Type-A connectors for easy file transfer.',
    price: 110,
    images: ['https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=600&q=80'],
    stock: 45,
    isPreOrder: false,
    sku: 'STR-DUAL-128G',
  },
  {
    categorySlug: 'storage',
    name: 'Samsung T7 Portable SSD 500GB',
    slug: 'samsung-t7-portable-ssd-500gb',
    description: 'Blazing fast external solid-state drive with read speeds up to 1050MB/s and shock-resistant aluminum casing.',
    price: 480,
    images: ['https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=600&q=80'],
    stock: 12,
    isPreOrder: false,
    sku: 'STR-SAM-SSD500',
  },

  // ── GAMING ───────────────────────────────────────────────────────────────
  {
    categorySlug: 'gaming',
    name: 'Wireless Gaming Controller for Phone & PC',
    slug: 'wireless-gaming-controller-for-phone-pc',
    description: 'Ergonomic dual-analog Bluetooth gaming controller with phone holder clip, dual vibration, and turbo function.',
    price: 160,
    images: ['https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&w=600&q=80'],
    stock: 28,
    isPreOrder: false,
    sku: 'GAM-CTRL-WIR',
  },
  {
    categorySlug: 'gaming',
    name: 'Low Latency Gaming Earbuds with RGB',
    slug: 'low-latency-gaming-earbuds-with-rgb',
    description: 'Ultra-low 45ms gaming latency mode, dynamic RGB lighting breathing case, and 3D spatial surround sound.',
    price: 190,
    images: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80'],
    stock: 35,
    isPreOrder: false,
    sku: 'GAM-EAR-RGB',
  },
  {
    categorySlug: 'gaming',
    name: 'Mobile Gaming Phone Cooler Fan',
    slug: 'mobile-gaming-phone-cooler-fan',
    description: 'Semiconductor magnetic phone radiator cooling fan to keep FPS steady during intense gaming sessions.',
    price: 95,
    images: ['https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&w=600&q=80'],
    stock: 40,
    isPreOrder: false,
    sku: 'GAM-FAN-COOL',
  },

  // ── BEST SELLERS ─────────────────────────────────────────────────────────
  {
    categorySlug: 'best-sellers',
    name: 'Oraimo AirPods Pro Wireless Earbuds',
    slug: 'best-seller-oraimo-airpods-pro',
    description: 'Top-selling wireless earbuds across Ghana. High-fidelity audio with deep bass and all-day battery.',
    price: 320,
    compareAtPrice: 380,
    images: ['https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=600&q=80'],
    stock: 100,
    isPreOrder: false,
    sku: 'BS-ORA-AIRPRO',
  },
  {
    categorySlug: 'best-sellers',
    name: '20W Fast Charger (Type-C)',
    slug: 'best-seller-20w-fast-charger',
    description: 'Most popular fast wall charger for iPhone and Android devices.',
    price: 80,
    compareAtPrice: 100,
    images: ['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80'],
    stock: 80,
    isPreOrder: false,
    sku: 'BS-20W-CHG',
  },
  {
    categorySlug: 'best-sellers',
    name: 'USB-C Cable 1m (Fast Charging)',
    slug: 'best-seller-usb-c-cable-1m',
    description: 'Top-rated 1m fast charging Type-C cable.',
    price: 45,
    images: ['https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=600&q=80'],
    stock: 150,
    isPreOrder: false,
    sku: 'BS-USBC-1M',
  },
  {
    categorySlug: 'best-sellers',
    name: 'Oraimo Power Bank 20000mAh',
    slug: 'best-seller-oraimo-power-bank-20k',
    description: 'Customer favorite 20,000mAh portable charger with LED power display.',
    price: 180,
    compareAtPrice: 220,
    images: ['https://images.unsplash.com/photo-1609592424364-a6c6e3dca16e?auto=format&fit=crop&w=600&q=80'],
    stock: 65,
    isPreOrder: false,
    sku: 'BS-ORA-PB20K',
  },
  {
    categorySlug: 'best-sellers',
    name: 'Wireless Headphones (Over-Ear)',
    slug: 'best-seller-wireless-headphones-over-ear',
    description: 'High-comfort wireless over-ear headphones with 40-hour playback.',
    price: 350,
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'],
    stock: 30,
    isPreOrder: false,
    sku: 'BS-OVR-HEAD',
  },
  {
    categorySlug: 'best-sellers',
    name: 'Car Charger (Dual USB)',
    slug: 'best-seller-car-charger-dual-usb',
    description: 'Essential dual port car adapter for on-the-go fast charging.',
    price: 60,
    images: ['https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80'],
    stock: 90,
    isPreOrder: false,
    sku: 'BS-CAR-CHG',
  },
];

async function seedProducts() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI is not defined in .env');
    process.exit(1);
  }

  console.log('Connecting to MongoDB...');
  await mongoose.connect(uri, { dbName: process.env.DB_NAME || 'c-mopol' });
  console.log(`Connected to MongoDB! (DB: ${mongoose.connection.name})`);

  // Load all categories
  const categories = await Category.find();
  const categoryMap = {};
  categories.forEach((cat) => {
    categoryMap[cat.slug.toLowerCase()] = cat._id;
  });

  console.log(`Found ${categories.length} categories in database:`, Object.keys(categoryMap));

  let createdCount = 0;
  let updatedCount = 0;

  for (const item of SEED_PRODUCTS) {
    const categoryId = categoryMap[item.categorySlug.toLowerCase()];
    if (!categoryId) {
      console.warn(`⚠️  Category slug "${item.categorySlug}" not found in database. Skipping product: ${item.name}`);
      continue;
    }

    const productPayload = {
      name: item.name,
      slug: item.slug,
      description: item.description,
      price: item.price,
      compareAtPrice: item.compareAtPrice,
      category: categoryId,
      images: item.images,
      stock: item.stock !== undefined ? item.stock : 20,
      isPreOrder: Boolean(item.isPreOrder),
      sku: item.sku,
      isActive: true,
    };

    let product = await Product.findOne({ slug: item.slug });
    if (!product) {
      await Product.create(productPayload);
      createdCount++;
      console.log(`✓ Created: [${item.categorySlug.toUpperCase()}] ${item.name} (${item.isPreOrder ? 'Pre-order' : 'In Stock'}) - GH₵ ${item.price}`);
    } else {
      Object.assign(product, productPayload);
      await product.save();
      updatedCount++;
      console.log(`• Updated: [${item.categorySlug.toUpperCase()}] ${item.name}`);
    }
  }

  console.log('\n======================================================');
  console.log(`Product Seeding Complete!`);
  console.log(`Newly Created: ${createdCount} | Updated: ${updatedCount}`);
  console.log('Products are now ready and linked to their respective categories!');
  console.log('Check your frontend pages:');
  console.log('  - Homepage Best Sellers: http://localhost:3000');
  console.log('  - Audio: http://localhost:3000/category/audio');
  console.log('  - Chargers: http://localhost:3000/category/chargers');
  console.log('  - Cables: http://localhost:3000/category/cables');
  console.log('  - Power Banks: http://localhost:3000/category/power-banks');
  console.log('  - Storage: http://localhost:3000/category/storage');
  console.log('  - Gaming: http://localhost:3000/category/gaming');
  console.log('  - Best Sellers: http://localhost:3000/category/best-sellers');
  console.log('======================================================\n');

  await mongoose.disconnect();
}

seedProducts().catch((err) => {
  console.error('Error seeding products:', err);
  process.exit(1);
});
