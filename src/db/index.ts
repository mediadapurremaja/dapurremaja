import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { env, isNeonConfigured } from "@/env";
import * as schema from "./schema";

function createDb() {
  if (!isNeonConfigured() || !env.DATABASE_URL) {
    return null;
  }
  const sql = neon(env.DATABASE_URL);
  return drizzle(sql, { schema });
}

export const db = createDb();
