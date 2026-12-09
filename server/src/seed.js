import "dotenv/config";
import mongoose from "mongoose";
import { seedDatabase } from "./seedIfEmpty.js";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/agrovoro";
const force = process.argv.includes("--force");

async function run() {
  await mongoose.connect(MONGODB_URI);
  const result = await seedDatabase({ force });
  console.log(result.seeded ? "Database seeded successfully." : "Database already has data. Pass --force to re-seed.");
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
