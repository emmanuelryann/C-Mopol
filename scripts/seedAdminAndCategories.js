import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from '../src/models/user.js';
import Category from '../src/models/category.js';

const STANDARD_CATEGORIES = [
  { name: 'Audio', slug: 'audio', description: 'Wireless earbuds, over-ear headphones, and portable speakers.' },
  { name: 'Chargers', slug: 'chargers', description: 'Fast wall chargers, GaN adapters, and car chargers.' },
  { name: 'Cables', slug: 'cables', description: 'Durable USB-C, Lightning, and fast charging cables.' },
  { name: 'Power Banks', slug: 'power-banks', description: 'High-capacity power banks with fast charging.' },
  { name: 'Storage', slug: 'storage', description: 'MicroSD cards, USB drives, and portable SSDs.' },
  { name: 'Gaming', slug: 'gaming', description: 'Gaming controllers, cooling fans, and low-latency audio.' },
  { name: 'Wearable Tech', slug: 'wearables', description: 'Smartwatches, fitness bands, and wearable accessories.' },
  { name: 'Networking', slug: 'networking', description: 'Routers, pocket Wi-Fi devices, and network adapters.' },
  { name: 'Best Sellers', slug: 'best-sellers', description: 'Top rated and most popular customer favorites.' },
];

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI is not defined in .env');
    process.exit(1);
  }

  console.log('Connecting to MongoDB...');
  await mongoose.connect(uri, { dbName: process.env.DB_NAME || 'c-mopol' });
  console.log(`Connected to DB: ${mongoose.connection.name}!`);

  // 1. Ensure Admin User
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@cmopol.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';

  let admin = await User.findOne({ email: adminEmail.toLowerCase() });
  if (!admin) {
    admin = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: adminEmail.toLowerCase(),
      password: adminPassword, // User model pre('save') hook hashes it with 12 rounds
      role: 'admin',
      isEmailVerified: true,
      status: 'active',
      phone: '+233501234567',
    });
    console.log(`Created new Admin user: ${adminEmail} (password: ${adminPassword})`);
  } else {
    admin.role = 'admin';
    admin.status = 'active';
    admin.isEmailVerified = true;
    admin.password = adminPassword; // User model pre('save') hook hashes it with 12 rounds
    await admin.save();
    console.log(`Updated existing user ${adminEmail} to admin role with password: ${adminPassword}.`);
  }

  // 2. Ensure Categories
  console.log('\nSetting up categories...');
  const categoryMap = {};
  for (const cat of STANDARD_CATEGORIES) {
    let existing = await Category.findOne({ slug: cat.slug });
    if (!existing) {
      existing = await Category.create({
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        isActive: true,
      });
      console.log(`✓ Created category: "${cat.name}" [ID: ${existing._id}]`);
    } else {
      existing.isActive = true;
      await existing.save();
      console.log(`• Existing category: "${cat.name}" [ID: ${existing._id}]`);
    }
    categoryMap[cat.slug] = existing._id.toString();
  }

  console.log('\nAll categories ready!');
  console.log('Category IDs mapping for Postman product creation:');
  console.table(categoryMap);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seeding error:', err);
  process.exit(1);
});
