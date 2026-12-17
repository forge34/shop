import { config as loadEnv } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';

loadEnv({
  path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../.env'),
});
import { createPrismaClient } from '../src/client.js';

const prisma = createPrismaClient(process.env.DATABASE_URL);

type SeedProduct = {
  name: string;
  description: string;
  price: number; // cents
  stockQuantity: number;
  isFeatured?: boolean;
  slug: string;
};

type SeedCategory = {
  name: string;
  description: string;
  products: SeedProduct[];
};

const catalog: SeedCategory[] = [
  {
    name: 'Electronics',
    description: 'Gadgets and devices for everyday life.',
    products: [
      { name: 'Aurora Wireless Headphones', description: 'Noise-cancelling over-ear headphones with 40-hour battery life and Bluetooth 5.3.', price: 19999, stockQuantity: 25, isFeatured: true, slug: 'aurora-headphones' },
      { name: 'Pulse Smart Watch', description: 'Fitness and sleep tracking, heart-rate sensor, and a bright AMOLED display.', price: 24999, stockQuantity: 40, slug: 'pulse-smart-watch' },
      { name: 'Volt USB-C Power Bank', description: '20000mAh fast-charge power bank with two USB-C ports.', price: 4999, stockQuantity: 120, slug: 'volt-power-bank' },
      { name: 'Echo Bluetooth Speaker', description: 'Room-filling portable speaker with 20 hours of playtime and IPX7 waterproofing.', price: 8999, stockQuantity: 0, slug: 'echo-speaker' },
      { name: 'Lens Pro Webcam 4K', description: '4K webcam with autofocus, dual microphones, and a privacy shutter.', price: 12999, stockQuantity: 18, slug: 'lens-pro-webcam' },
    ],
  },
  {
    name: 'Clothing',
    description: 'Everyday apparel and accessories.',
    products: [
      { name: 'Merino Crew Sweater', description: 'Soft, breathable 100% merino wool sweater for cooler days.', price: 8999, stockQuantity: 35, slug: 'merino-sweater' },
      { name: 'Trail Runner Shoes', description: 'Lightweight trail shoes with grippy outsole and cushioned midsole.', price: 11999, stockQuantity: 22, isFeatured: true, slug: 'trail-runner-shoes' },
      { name: 'Classic Denim Jacket', description: 'A timeless denim jacket with a relaxed fit, made from sturdy cotton denim.', price: 7499, stockQuantity: 15, slug: 'denim-jacket' },
      { name: 'Everyday Canvas Tote', description: 'Durable canvas tote with reinforced handles and an interior pocket.', price: 2999, stockQuantity: 200, slug: 'canvas-tote' },
      { name: 'Hydra Rain Shell', description: 'Waterproof, packable rain jacket with sealed seams.', price: 15999, stockQuantity: 0, slug: 'rain-shell' },
    ],
  },
  {
    name: 'Home & Kitchen',
    description: 'Tools and comforts for home and cooking.',
    products: [
      { name: 'ChefPro Knife Set', description: 'Six-piece stainless steel knife set with a walnut storage block.', price: 14999, stockQuantity: 30, slug: 'chefpro-knives' },
      { name: 'Aroma Pour-Over Set', description: 'Ceramic pour-over dripper and carafe for slow, flavourful coffee.', price: 4499, stockQuantity: 55, slug: 'pour-over-set' },
      { name: 'Lumen Desk Lamp', description: 'Dimmable desk lamp with warm-to-cool colour temperature control.', price: 5999, stockQuantity: 48, slug: 'lumen-desk-lamp' },
      { name: 'Terra Stoneware Mug · Set of 4', description: 'Hand-glazed stoneware mugs, dishwasher and microwave safe.', price: 3499, stockQuantity: 90, slug: 'stoneware-mugs' },
      { name: 'Cast Iron Skillet 26cm', description: 'Pre-seasoned cast iron skillet for searing, baking, and frying.', price: 3999, stockQuantity: 27, slug: 'cast-iron-skillet' },
    ],
  },
  {
    name: 'Books',
    description: 'Fiction, non-fiction, and references.',
    products: [
      { name: 'The Midnight Atlas (Hardcover)', description: 'A bestselling literary fantasy following a cartographer of imaginary cities.', price: 2799, stockQuantity: 60, slug: 'midnight-atlas' },
      { name: 'Designing Interfaces', description: 'A practical guide to interface design patterns, second edition.', price: 5999, stockQuantity: 14, isFeatured: true, slug: 'designing-interfaces' },
      { name: 'Gardening for Small Spaces', description: 'Grow herbs, vegetables, and flowers in pots, balconies, and tiny yards.', price: 2499, stockQuantity: 75, slug: 'gardening-small-spaces' },
      { name: 'A Brief History of Maps', description: 'How maps shaped empires, trade, and our view of the world.', price: 3299, stockQuantity: 33, slug: 'history-of-maps' },
      { name: 'The Little Book of Baking', description: 'Fifty clear, reliable recipes for breads, cakes, and pastries.', price: 2199, stockQuantity: 0, slug: 'little-book-of-baking' },
    ],
  },
  {
    name: 'Sports & Outdoors',
    description: 'Gear for training and the trail.',
    products: [
      { name: 'Summit 65L Backpack', description: '65-litre internal frame pack with ventilated back panel and rain cover.', price: 17999, stockQuantity: 12, isFeatured: true, slug: 'summit-backpack' },
      { name: 'Flex Yoga Mat Pro', description: '6mm non-slip mat with alignment lines and carrying strap.', price: 4999, stockQuantity: 80, slug: 'yoga-mat' },
      { name: 'Core Resistance Bands · Set of 3', description: 'Fabric resistance bands in light, medium, and heavy.', price: 1999, stockQuantity: 150, slug: 'resistance-bands' },
      { name: 'TrailBlaze Insulated Bottle', description: '1L bottle keeps drinks cold 24 hours or hot 12 hours.', price: 2999, stockQuantity: 110, slug: 'insulated-bottle' },
      { name: 'Altitude Trekking Poles', description: 'Carbon fibre poles with cork grips and quick locks.', price: 9999, stockQuantity: 6, slug: 'trekking-poles' },
    ],
  },
  {
    name: 'Beauty',
    description: 'Skincare and personal care essentials.',
    products: [
      { name: 'Botanic Facial Cleanser', description: 'Gentle gel cleanser with aloe and chamomile for daily use.', price: 1899, stockQuantity: 85, slug: 'facial-cleanser' },
      { name: 'Vitamin C Glow Serum', description: '15% vitamin C serum to brighten and even skin tone.', price: 3499, stockQuantity: 42, slug: 'vitamin-c-serum' },
      { name: 'Shea Hand Cream', description: 'Rich shea butter hand cream with a light almond scent.', price: 1299, stockQuantity: 300, slug: 'shea-hand-cream' },
      { name: 'Mineral Sunscreen SPF 50', description: 'Zinc-based mineral sunscreen, fragrance-free, reef friendly.', price: 2199, stockQuantity: 64, slug: 'mineral-sunscreen' },
      { name: 'Rose Clay Face Mask', description: 'Pink clay mask that gently exfoliates and softens skin.', price: 2499, stockQuantity: 38, slug: 'rose-clay-mask' },
    ],
  },
];

async function main() {
  await prisma.$transaction(async (tx) => {
    await tx.cartItem.deleteMany();
    await tx.cart.deleteMany();
    await tx.productImage.deleteMany();
    await tx.product.deleteMany();
    await tx.category.deleteMany();

    for (const cat of catalog) {
      const category = await tx.category.create({
        data: { name: cat.name, description: cat.description },
      });
      for (const p of cat.products) {
        const product = await tx.product.create({
          data: {
            name: p.name,
            description: p.description,
            price: p.price,
            stockQuantity: p.stockQuantity,
            isFeatured: p.isFeatured ?? false,
            categoryId: category.categoryId,
          },
        });
        await tx.productImage.createMany({
          data: [
            { productId: product.productId, imageUrl: `/images/products/${p.slug}.svg`, isPrimary: true },
            { productId: product.productId, imageUrl: `/images/products/${p.slug}-alt.svg`, isPrimary: false },
          ],
        });
      }
    }
  });

  const username = process.env.ADMIN_USERNAME ?? 'admin';
  const password = process.env.ADMIN_PASSWORD ?? 'admin123';
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.admin.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash },
  });

  const count = await prisma.product.count();
  console.log(`Seeded ${count} products and admin "${username}".`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
