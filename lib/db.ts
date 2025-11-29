import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set")
}

export const sql = neon(process.env.DATABASE_URL)

// Initialize database with table if it doesn't exist
export async function initDatabase() {
  await sql`
    CREATE TABLE IF NOT EXISTS sabjis (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      image_url TEXT NOT NULL,
      category TEXT,
      is_favorite BOOLEAN DEFAULT false,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS pick_history (
      id SERIAL PRIMARY KEY,
      sabji_id INTEGER REFERENCES sabjis(id) ON DELETE CASCADE,
      picked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `
}
