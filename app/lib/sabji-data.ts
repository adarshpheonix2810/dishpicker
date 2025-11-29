// Database storage for sabji data using Neon PostgreSQL

import { sql, initDatabase } from "@/lib/db"

export type Category = "curry" | "dry" | "dal" | "paneer" | "mixed" | "other"

export interface Sabji {
  id: string
  name: string
  imageUrl: string
  category?: Category
  isFavorite?: boolean
}

// Initialize database on first import
let isInitialized = false
async function ensureInitialized() {
  if (!isInitialized) {
    await initDatabase()
    isInitialized = true
  }
}

export async function getAllSabjis(): Promise<Sabji[]> {
  await ensureInitialized()
  const rows = await sql`SELECT * FROM sabjis ORDER BY created_at DESC`
  return rows.map((row: any) => ({
    id: String(row.id),
    name: row.name,
    imageUrl: row.image_url,
    category: row.category as Category,
    isFavorite: row.is_favorite,
  }))
}

export async function getRandomSabji(options?: {
  excludeRecent?: boolean
  favoritesOnly?: boolean
  category?: Category
}): Promise<Sabji | null> {
  await ensureInitialized()
  
  let query = sql`SELECT * FROM sabjis WHERE 1=1`

  // Build filters
  if (options?.favoritesOnly) {
    query = sql`SELECT * FROM sabjis WHERE is_favorite = true`
  }

  if (options?.category) {
    if (options?.favoritesOnly) {
      query = sql`SELECT * FROM sabjis WHERE is_favorite = true AND category = ${options.category}`
    } else {
      query = sql`SELECT * FROM sabjis WHERE category = ${options.category}`
    }
  }

  // Exclude recently picked (last 3 picks)
  if (options?.excludeRecent) {
    if (options?.favoritesOnly && options?.category) {
      query = sql`
        SELECT * FROM sabjis 
        WHERE is_favorite = true 
        AND category = ${options.category}
        AND id NOT IN (
          SELECT sabji_id FROM pick_history 
          ORDER BY picked_at DESC LIMIT 3
        )
      `
    } else if (options?.favoritesOnly) {
      query = sql`
        SELECT * FROM sabjis 
        WHERE is_favorite = true 
        AND id NOT IN (
          SELECT sabji_id FROM pick_history 
          ORDER BY picked_at DESC LIMIT 3
        )
      `
    } else if (options?.category) {
      query = sql`
        SELECT * FROM sabjis 
        WHERE category = ${options.category}
        AND id NOT IN (
          SELECT sabji_id FROM pick_history 
          ORDER BY picked_at DESC LIMIT 3
        )
      `
    } else {
      query = sql`
        SELECT * FROM sabjis 
        WHERE id NOT IN (
          SELECT sabji_id FROM pick_history 
          ORDER BY picked_at DESC LIMIT 3
        )
      `
    }
  }

  const rows = await query
  
  if (rows.length === 0) {
    return null
  }

  const randomIndex = Math.floor(Math.random() * rows.length)
  const row = rows[randomIndex]
  
  // Add to history
  await sql`INSERT INTO pick_history (sabji_id) VALUES (${row.id})`

  // Clean up old history (keep last 20)
  await sql`
    DELETE FROM pick_history 
    WHERE id NOT IN (
      SELECT id FROM pick_history ORDER BY picked_at DESC LIMIT 20
    )
  `

  return {
    id: String(row.id),
    name: row.name,
    imageUrl: row.image_url,
    category: row.category as Category,
    isFavorite: row.is_favorite,
  }
}

export async function addSabji(sabji: Omit<Sabji, "id">): Promise<Sabji> {
  await ensureInitialized()
  const rows = await sql`
    INSERT INTO sabjis (name, image_url, category, is_favorite)
    VALUES (${sabji.name}, ${sabji.imageUrl}, ${sabji.category || null}, false)
    RETURNING *
  `
  const row = rows[0]
  return {
    id: String(row.id),
    name: row.name,
    imageUrl: row.image_url,
    category: row.category as Category,
    isFavorite: row.is_favorite,
  }
}

export async function updateSabji(id: string, updates: Partial<Omit<Sabji, "id">>): Promise<Sabji | null> {
  await ensureInitialized()
  
  // Build update query dynamically
  if (updates.name && updates.imageUrl && updates.category !== undefined) {
    const rows = await sql`
      UPDATE sabjis 
      SET name = ${updates.name}, image_url = ${updates.imageUrl}, category = ${updates.category}
      WHERE id = ${id} 
      RETURNING *
    `
    if (rows.length === 0) return null
    const row = rows[0]
    return {
      id: String(row.id),
      name: row.name,
      imageUrl: row.image_url,
      category: row.category as Category,
      isFavorite: row.is_favorite,
    }
  } else if (updates.name && updates.imageUrl) {
    const rows = await sql`
      UPDATE sabjis 
      SET name = ${updates.name}, image_url = ${updates.imageUrl}
      WHERE id = ${id} 
      RETURNING *
    `
    if (rows.length === 0) return null
    const row = rows[0]
    return {
      id: String(row.id),
      name: row.name,
      imageUrl: row.image_url,
      category: row.category as Category,
      isFavorite: row.is_favorite,
    }
  } else if (updates.name) {
    const rows = await sql`
      UPDATE sabjis 
      SET name = ${updates.name}
      WHERE id = ${id} 
      RETURNING *
    `
    if (rows.length === 0) return null
    const row = rows[0]
    return {
      id: String(row.id),
      name: row.name,
      imageUrl: row.image_url,
      category: row.category as Category,
      isFavorite: row.is_favorite,
    }
  } else if (updates.imageUrl) {
    const rows = await sql`
      UPDATE sabjis 
      SET image_url = ${updates.imageUrl}
      WHERE id = ${id} 
      RETURNING *
    `
    if (rows.length === 0) return null
    const row = rows[0]
    return {
      id: String(row.id),
      name: row.name,
      imageUrl: row.image_url,
      category: row.category as Category,
      isFavorite: row.is_favorite,
    }
  } else if (updates.category !== undefined) {
    const rows = await sql`
      UPDATE sabjis 
      SET category = ${updates.category}
      WHERE id = ${id} 
      RETURNING *
    `
    if (rows.length === 0) return null
    const row = rows[0]
    return {
      id: String(row.id),
      name: row.name,
      imageUrl: row.image_url,
      category: row.category as Category,
      isFavorite: row.is_favorite,
    }
  }

  return null
}

export async function deleteSabji(id: string): Promise<boolean> {
  await ensureInitialized()
  const rows = await sql`DELETE FROM sabjis WHERE id = ${id} RETURNING id`
  return rows.length > 0
}

export async function toggleFavorite(id: string): Promise<Sabji | null> {
  await ensureInitialized()
  const rows = await sql`
    UPDATE sabjis 
    SET is_favorite = NOT is_favorite 
    WHERE id = ${id} 
    RETURNING *
  `
  
  if (rows.length === 0) {
    return null
  }

  const row = rows[0]
  return {
    id: String(row.id),
    name: row.name,
    imageUrl: row.image_url,
    category: row.category as Category,
    isFavorite: row.is_favorite,
  }
}

export async function searchSabjis(query: string): Promise<Sabji[]> {
  await ensureInitialized()
  const rows = await sql`
    SELECT * FROM sabjis 
    WHERE LOWER(name) LIKE ${`%${query.toLowerCase()}%`}
    ORDER BY created_at DESC
  `
  return rows.map((row: any) => ({
    id: String(row.id),
    name: row.name,
    imageUrl: row.image_url,
    category: row.category as Category,
    isFavorite: row.is_favorite,
  }))
}

export async function getSabjisByCategory(category: Category): Promise<Sabji[]> {
  await ensureInitialized()
  const rows = await sql`SELECT * FROM sabjis WHERE category = ${category} ORDER BY created_at DESC`
  return rows.map((row: any) => ({
    id: String(row.id),
    name: row.name,
    imageUrl: row.image_url,
    category: row.category as Category,
    isFavorite: row.is_favorite,
  }))
}

export async function getPickHistory() {
  await ensureInitialized()
  const rows = await sql`
    SELECT s.*, ph.picked_at 
    FROM pick_history ph
    JOIN sabjis s ON ph.sabji_id = s.id
    ORDER BY ph.picked_at DESC
    LIMIT 10
  `
  
  return rows.map((row: any) => ({
    sabji: {
      id: String(row.id),
      name: row.name,
      imageUrl: row.image_url,
      category: row.category as Category,
      isFavorite: row.is_favorite,
    },
    timestamp: new Date(row.picked_at).getTime(),
  }))
}

export async function getSabjisCount(): Promise<number> {
  await ensureInitialized()
  const rows = await sql`SELECT COUNT(*) as count FROM sabjis`
  return Number(rows[0].count)
}
