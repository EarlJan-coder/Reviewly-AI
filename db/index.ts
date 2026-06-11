import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as relations from "@/db/relations";
import * as schema from "@/db/schema";
import { getEnv } from "@/lib/env";

const fullSchema = { ...schema, ...relations };

type Database = ReturnType<typeof createDatabase>;

let database: Database | null = null;

function createDatabase() {
  const sql = neon(getEnv().DATABASE_URL);
  return drizzle(sql, { schema: fullSchema });
}

function getDatabase() {
  database ??= createDatabase();
  return database;
}

export const db = new Proxy({} as Database, {
  get(_target, prop, receiver) {
    return Reflect.get(getDatabase(), prop, receiver);
  }
});

export { fullSchema as schema };
