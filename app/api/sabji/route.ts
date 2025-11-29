// API routes for sabji operations

import { type NextRequest, NextResponse } from "next/server"
import {
  getAllSabjis,
  getRandomSabji,
  addSabji,
  deleteSabji,
  updateSabji,
  toggleFavorite,
  searchSabjis,
  getSabjisByCategory,
  getPickHistory,
  type Category,
} from "@/app/lib/sabji-data"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const type = searchParams.get("type")
  const query = searchParams.get("query")
  const category = searchParams.get("category") as Category | null

  try {
    if (type === "random") {
      const excludeRecent = searchParams.get("excludeRecent") === "true"
      const favoritesOnly = searchParams.get("favoritesOnly") === "true"
      const filterCategory = searchParams.get("filterCategory") as Category | null

      const sabji = await getRandomSabji({
        excludeRecent,
        favoritesOnly,
        category: filterCategory || undefined,
      })

      if (!sabji) {
        return NextResponse.json({ error: "No sabji found matching criteria" }, { status: 404 })
      }

      return NextResponse.json(sabji)
    }

    if (type === "history") {
      const history = await getPickHistory()
      return NextResponse.json(history)
    }

    if (type === "search" && query) {
      const results = await searchSabjis(query)
      return NextResponse.json(results)
    }

    if (type === "category" && category) {
      const results = await getSabjisByCategory(category)
      return NextResponse.json(results)
    }

    const allSabjis = await getAllSabjis()
    return NextResponse.json(allSabjis)
  } catch (error) {
    console.error("Database error:", error)
    return NextResponse.json({ error: "Database error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, imageUrl, category } = body

    if (!name || !imageUrl) {
      return NextResponse.json({ error: "Name and imageUrl are required" }, { status: 400 })
    }

    const newSabji = await addSabji({ name, imageUrl, category })
    return NextResponse.json(newSabji, { status: 201 })
  } catch (error) {
    console.error("Database error:", error)
    return NextResponse.json({ error: "Failed to add sabji" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")
    const action = searchParams.get("action")

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 })
    }

    if (action === "toggleFavorite") {
      const updatedSabji = await toggleFavorite(id)
      if (!updatedSabji) {
        return NextResponse.json({ error: "Sabji not found" }, { status: 404 })
      }
      return NextResponse.json(updatedSabji)
    }

    const body = await request.json()
    const updatedSabji = await updateSabji(id, body)

    if (!updatedSabji) {
      return NextResponse.json({ error: "Sabji not found" }, { status: 404 })
    }

    return NextResponse.json(updatedSabji)
  } catch (error) {
    console.error("Database error:", error)
    return NextResponse.json({ error: "Failed to update sabji" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 })
    }

    const success = await deleteSabji(id)
    if (!success) {
      return NextResponse.json({ error: "Sabji not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Sabji deleted successfully" }, { status: 200 })
  } catch (error) {
    console.error("Database error:", error)
    return NextResponse.json({ error: "Failed to delete sabji" }, { status: 500 })
  }
}
