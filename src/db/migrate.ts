import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { Database } from "bun:sqlite";

const exists = await Bun.file(Bun.env.DB_FILE_NAME.split(":")[1]).exists()

if (!exists) {
  await Bun.write(Bun.env.DB_FILE_NAME.split(":")[1], Buffer.from(""))
}

const sqlite = new Database(Bun.env.DB_FILE_NAME);
const db = drizzle(sqlite);

migrate(db, { migrationsFolder: "./drizzle" });
