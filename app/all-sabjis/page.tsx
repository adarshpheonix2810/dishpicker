"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Trash2, ArrowLeft, Star, Edit2, Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

type Category = "curry" | "dry" | "dal" | "paneer" | "mixed" | "other"

interface Sabji {
  id: string
  name: string
  imageUrl: string
  category?: Category
  isFavorite?: boolean
}

export default function AllSabjisPage() {
  const [sabjis, setSabjis] = useState<Sabji[]>([])
  const [filteredSabjis, setFilteredSabjis] = useState<Sabji[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [editingSabji, setEditingSabji] = useState<Sabji | null>(null)
  const [editForm, setEditForm] = useState({ name: "", imageUrl: "", category: "" })
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)

  const fetchAllSabjis = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/sabji")
      const data = await response.json()
      setSabjis(data)
      setFilteredSabjis(data)
    } catch (error) {
      console.error("Error fetching sabjis:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let filtered = [...sabjis]

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
    }

    // Category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter((s) => s.category === categoryFilter)
    }

    // Favorites filter
    if (showFavoritesOnly) {
      filtered = filtered.filter((s) => s.isFavorite)
    }

    setFilteredSabjis(filtered)
  }, [searchQuery, categoryFilter, showFavoritesOnly, sabjis])

  const handleToggleFavorite = async (id: string) => {
    try {
      const response = await fetch(`/api/sabji?id=${id}&action=toggleFavorite`, {
        method: "PATCH",
      })

      if (response.ok) {
        const updatedSabji = await response.json()
        setSabjis((prev) => prev.map((s) => (s.id === id ? updatedSabji : s)))
      }
    } catch (error) {
      console.error("Error toggling favorite:", error)
    }
  }

  const handleEditClick = (sabji: Sabji) => {
    setEditingSabji(sabji)
    setEditForm({
      name: sabji.name,
      imageUrl: sabji.imageUrl,
      category: sabji.category || "",
    })
  }

  const handleEditSave = async () => {
    if (!editingSabji) return

    try {
      const response = await fetch(`/api/sabji?id=${editingSabji.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      })

      if (response.ok) {
        const updatedSabji = await response.json()
        setSabjis((prev) => prev.map((s) => (s.id === editingSabji.id ? updatedSabji : s)))
        setEditingSabji(null)
      }
    } catch (error) {
      console.error("Error updating sabji:", error)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return

    setDeleting(true)
    try {
      const response = await fetch(`/api/sabji?id=${deleteId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        // Remove the deleted sabji from the list
        setSabjis((prev) => prev.filter((s) => s.id !== deleteId))
        setDeleteId(null)
      } else {
        console.error("Failed to delete sabji")
      }
    } catch (error) {
      console.error("Error deleting sabji:", error)
    } finally {
      setDeleting(false)
    }
  }

  useEffect(() => {
    fetchAllSabjis()
  }, [])

  return (
    <main className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-green-50 dark:from-orange-950 dark:via-slate-950 dark:to-green-950 transition-colors duration-300">
      <ThemeToggle />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        {/* Header */}
        <header className="text-center mb-8 animate-fade-in">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-green-800 dark:text-green-300 mb-2 text-pretty">
            All Sabjis
          </h1>
          <p className="text-base sm:text-lg text-orange-700 dark:text-orange-300 mb-6">
            Manage your collection of {sabjis.length} vegetable dishes
          </p>

          {/* Back Button */}
          <Button
            asChild
            variant="outline"
            className="border-2 border-green-600 dark:border-green-400 text-green-700 dark:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/30 mb-8"
          >
            <Link href="/" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Picker
            </Link>
          </Button>
        </header>

        {/* Search and Filter Bar */}
        {!loading && sabjis.length > 0 && (
          <div className="max-w-4xl mx-auto mb-8 space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search sabjis..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Filter Controls */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="sm:w-48">
                  <SelectValue placeholder="Category" />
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

              <Button
                variant={showFavoritesOnly ? "default" : "outline"}
                onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                className="flex items-center gap-2"
              >
                <Star className={`h-4 w-4 ${showFavoritesOnly ? "fill-current" : ""}`} />
                {showFavoritesOnly ? "Showing Favorites" : "Show Favorites"}
              </Button>
            </div>

            {/* Results Count */}
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
              Showing {filteredSabjis.length} of {sabjis.length} sabjis
            </p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading sabjis...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && sabjis.length === 0 && (
          <div className="text-center py-12 animate-fade-in">
            <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">No sabjis found</p>
            <Button asChild className="bg-orange-600 hover:bg-orange-700">
              <Link href="/upload">Add Your First Sabji</Link>
            </Button>
          </div>
        )}

        {/* Sabji Grid */}
        {!loading && filteredSabjis.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredSabjis.map((sabji, index) => (
              <div
                key={sabji.id}
                className="bg-white dark:bg-slate-800 rounded-xl shadow-lg hover:shadow-2xl overflow-hidden transition-all duration-300 hover:scale-105 animate-slide-up group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="aspect-square overflow-hidden bg-gray-100 dark:bg-slate-700 relative">
                  <img
                    src={sabji.imageUrl || "/placeholder.svg"}
                    alt={sabji.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Action Buttons */}
                  <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 z-10">
                    {/* Favorite Button */}
                    <button
                      onClick={() => handleToggleFavorite(sabji.id)}
                      className={`${sabji.isFavorite ? "bg-yellow-500 hover:bg-yellow-600" : "bg-gray-600 hover:bg-gray-700"} text-white p-2 rounded-full shadow-lg transition-all duration-300 hover:scale-110`}
                      aria-label="Toggle favorite"
                    >
                      <Star className={`h-4 w-4 ${sabji.isFavorite ? "fill-current" : ""}`} />
                    </button>

                    {/* Edit Button */}
                    <button
                      onClick={() => handleEditClick(sabji)}
                      className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full shadow-lg transition-all duration-300 hover:scale-110"
                      aria-label="Edit sabji"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => setDeleteId(sabji.id)}
                      className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full shadow-lg transition-all duration-300 hover:scale-110"
                      aria-label="Delete sabji"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <h3 className="text-lg sm:text-xl font-bold text-green-800 dark:text-green-300 line-clamp-2">
                      {sabji.name}
                    </h3>
                    {sabji.isFavorite && <Star className="h-5 w-5 text-yellow-500 fill-current shrink-0" />}
                  </div>
                  {sabji.category && (
                    <span className="inline-block px-2 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full text-xs">
                      {sabji.category}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No Results */}
        {!loading && sabjis.length > 0 && filteredSabjis.length === 0 && (
          <div className="text-center py-12 animate-fade-in">
            <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">No sabjis match your filters</p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("")
                setCategoryFilter("all")
                setShowFavoritesOnly(false)
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 mt-12">
          <Button
            asChild
            variant="outline"
            className="border-2 border-orange-600 dark:border-orange-400 text-orange-700 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/30 bg-transparent transition-all duration-300 hover:scale-105"
          >
            <Link href="/upload">Add New Sabji</Link>
          </Button>
        </nav>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent className="bg-white dark:bg-slate-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600 dark:text-red-400">Delete Sabji?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600 dark:text-gray-400">
              Are you sure you want to delete this sabji? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting} className="border-gray-300 dark:border-gray-600">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Dialog */}
      <Dialog open={editingSabji !== null} onOpenChange={(open) => !open && setEditingSabji(null)}>
        <DialogContent className="bg-white dark:bg-slate-800">
          <DialogHeader>
            <DialogTitle className="text-blue-600 dark:text-blue-400">Edit Sabji</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              Update the sabji name, image URL, or category.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Name</Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="Sabji name"
              />
            </div>
            <div>
              <Label htmlFor="edit-image">Image URL</Label>
              <Input
                id="edit-image"
                value={editForm.imageUrl}
                onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })}
                placeholder="Image URL"
              />
            </div>
            <div>
              <Label htmlFor="edit-category">Category</Label>
              <Select value={editForm.category} onValueChange={(value) => setEditForm({ ...editForm, category: value })}>
                <SelectTrigger id="edit-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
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
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingSabji(null)}>
              Cancel
            </Button>
            <Button onClick={handleEditSave} className="bg-blue-600 hover:bg-blue-700">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
