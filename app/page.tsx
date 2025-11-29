"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { History } from "lucide-react"

type Category = "curry" | "dry" | "dal" | "paneer" | "mixed" | "other"

interface Sabji {
  id: string
  name: string
  imageUrl: string
  category?: Category
  isFavorite?: boolean
}

export default function PickerPage() {
  const [sabji, setSabji] = useState<Sabji | null>(null)
  const [loading, setLoading] = useState(false)
  const [isSpinning, setIsSpinning] = useState(false)
  const [excludeRecent, setExcludeRecent] = useState(false)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [filterCategory, setFilterCategory] = useState<string>("all")
  const [error, setError] = useState<string | null>(null)

  const fetchRandomSabji = async () => {
    setLoading(true)
    setIsSpinning(true)
    setError(null)

    try {
      const params = new URLSearchParams({ type: "random" })
      if (excludeRecent) params.append("excludeRecent", "true")
      if (favoritesOnly) params.append("favoritesOnly", "true")
      if (filterCategory !== "all") params.append("filterCategory", filterCategory)

      const response = await fetch(`/api/sabji?${params}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        setError(errorData.error || "No sabji found matching your filters")
        setSabji(null)
      } else {
        const data = await response.json()
        setSabji(data)
      }
    } catch (error) {
      console.error("Error fetching sabji:", error)
      setError("Failed to fetch sabji")
    } finally {
      setLoading(false)
      setIsSpinning(false)
    }
  }

  useEffect(() => {
    fetchRandomSabji()
  }, [])

  return (
    <main className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-green-50 dark:from-orange-950 dark:via-slate-950 dark:to-green-950 transition-colors duration-300">
      <ThemeToggle />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        {/* Header */}
        <header className="text-center mb-8 sm:mb-12 lg:mb-16 animate-fade-in">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-green-800 dark:text-green-300 mb-2 text-pretty">
            Sabji Picker
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-orange-700 dark:text-orange-300">
            What vegetable dish should you eat today?
          </p>
        </header>

        {/* Main Content */}
        <div className="flex flex-col items-center justify-center gap-6 sm:gap-8 mb-8 sm:mb-12">
          {/* Filter Options */}
          <div className="w-full max-w-xl bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 space-y-4 animate-fade-in">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 text-center mb-4">
              Filter Options
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Exclude Recent */}
              <div className="flex items-center justify-between space-x-2 p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
                <Label htmlFor="exclude-recent" className="text-sm font-medium cursor-pointer">
                  Exclude Recent Picks
                </Label>
                <Switch
                  id="exclude-recent"
                  checked={excludeRecent}
                  onCheckedChange={setExcludeRecent}
                />
              </div>

              {/* Favorites Only */}
              <div className="flex items-center justify-between space-x-2 p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
                <Label htmlFor="favorites-only" className="text-sm font-medium cursor-pointer">
                  Favorites Only ⭐
                </Label>
                <Switch
                  id="favorites-only"
                  checked={favoritesOnly}
                  onCheckedChange={setFavoritesOnly}
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="space-y-2">
              <Label htmlFor="category-filter" className="text-sm font-medium">
                Category
              </Label>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger id="category-filter" className="w-full">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="curry">Curry</SelectItem>
                  <SelectItem value="dry">Dry Dish</SelectItem>
                  <SelectItem value="dal">Dal</SelectItem>
                  <SelectItem value="paneer">Paneer</SelectItem>
                  <SelectItem value="mixed">Mixed</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="w-full max-w-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-center animate-fade-in">
              <p className="text-red-700 dark:text-red-300">{error}</p>
            </div>
          )}

          {sabji && !error && (
            <div className="w-full max-w-xs sm:max-w-sm lg:max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-lg hover:shadow-2xl overflow-hidden transition-all duration-300 animate-slide-up">
              <div className="aspect-square overflow-hidden bg-gray-100 dark:bg-slate-700 relative group">
                <img
                  src={sabji.imageUrl || "/placeholder.svg"}
                  alt={sabji.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out animate-image-fade-in"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                {sabji.isFavorite && (
                  <div className="absolute top-4 right-4 bg-yellow-500 text-white p-2 rounded-full shadow-lg">
                    ⭐
                  </div>
                )}
              </div>
              <div className="p-6 sm:p-8 text-center">
                <h2 className="text-2xl sm:text-3xl font-bold text-green-800 dark:text-green-300 mb-2 text-pretty line-clamp-2">
                  {sabji.name}
                </h2>
                {sabji.category && (
                  <span className="inline-block px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full text-sm mb-2">
                    {sabji.category}
                  </span>
                )}
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Pick another option below</p>
              </div>
            </div>
          )}

          <Button
            onClick={fetchRandomSabji}
            disabled={loading}
            size="lg"
            className={`bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 dark:from-orange-600 dark:to-orange-700 dark:hover:from-orange-700 dark:hover:to-orange-800 text-white px-8 sm:px-12 py-3 sm:py-6 text-base sm:text-lg font-semibold rounded-full shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 ${isSpinning ? "animate-spin-smooth" : ""}`}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span>✨</span>
                Picking...
              </span>
            ) : (
              "Pick A Sabji"
            )}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
          <Button
            asChild
            variant="outline"
            className="border-2 border-purple-600 dark:border-purple-400 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/30 bg-transparent transition-all duration-300 hover:scale-105 text-sm sm:text-base"
          >
            <Link href="/history" className="flex items-center gap-2">
              <History className="h-4 w-4" />
              View History
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="border-2 border-green-600 dark:border-green-400 text-green-700 dark:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/30 bg-transparent transition-all duration-300 hover:scale-105 text-sm sm:text-base"
          >
            <Link href="/upload">Add New Sabji</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="border-2 border-orange-600 dark:border-orange-400 text-orange-700 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/30 bg-transparent transition-all duration-300 hover:scale-105 text-sm sm:text-base"
          >
            <Link href="/all-sabjis">View All Sabjis</Link>
          </Button>
        </nav>
      </div>
    </main>
  )
}
