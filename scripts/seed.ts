import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.local"));
loadEnvFile(path.resolve(process.cwd(), ".env"));

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set in .env.local or environment.");
  }

  const dbName = process.env.MONGODB_DB || "ecommerce_final_store";
  console.log(`Connecting to MongoDB (dbName: ${dbName})...`);
  await mongoose.connect(uri, { dbName });

  const { default: Product } = await import("../src/models/Product");
  const { default: User } = await import("../src/models/User");

  const dataPath = path.resolve(process.cwd(), "data/product.json");
  const rawProducts = JSON.parse(fs.readFileSync(dataPath, "utf8")) as Array<{
    name: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    subCategory: string;
    brand: string;
    images: string[];
    variants: string[];
    isActive: boolean;
    isFeatured?: boolean;
  }>;

  let upsertedCount = 0;
  for (const p of rawProducts) {
    await Product.updateOne(
      { name: p.name },
      {
        $set: {
          images: p.images,
        },
        $setOnInsert: {
          name: p.name,
          description: p.description,
          price: p.price,
          stock: p.stock,
          category: p.category.toLowerCase(),
          subCategory: p.subCategory.toLowerCase(),
          brand: p.brand,
          variants: p.variants,
          isActive: p.isActive,
          isFeatured: Boolean(p.isFeatured),
          rating: 0,
          numReviews: 0,
        },
      },
      { upsert: true }
    );
    upsertedCount++;
  }
  console.log(`Processed ${upsertedCount} products from data/product.json.`);

  const adminEmail = "admin@uniongoods.store";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("Admin@123456", 12);
    await User.create({
      name: "Store Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "ADMIN",
    });
    console.log(`Created admin user: ${adminEmail} / Admin@123456`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  const demoUserEmail = "user@uniongoods.store";
  const existingUser = await User.findOne({ email: demoUserEmail });
  if (!existingUser) {
    const hashedPassword = await bcrypt.hash("User@123456", 12);
    await User.create({
      name: "Demo Customer",
      email: demoUserEmail,
      password: hashedPassword,
      role: "USER",
    });
    console.log(`Created demo customer: ${demoUserEmail} / User@123456`);
  } else {
    console.log(`Demo customer already exists: ${demoUserEmail}`);
  }

  await mongoose.disconnect();
  console.log("Seed completed successfully.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
