"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

type Category = "curry" | "dry" | "dal" | "paneer" | "mixed" | "other"

export default function UploadPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: "",
    imageUrl: "",
    category: "" as Category | "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess(false)

    if (!formData.name.trim() || !formData.imageUrl.trim()) {
      setError("Please fill in all required fields")
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/sabji", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Failed to add sabji")
      }

      setSuccess(true)
      setFormData({ name: "", imageUrl: "", category: "" })

      // Redirect to home page after 2 seconds
      setTimeout(() => {
        router.push("/")
      }, 2000)
    } catch (err) {
      setError("Error adding sabji. Please try again.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-green-50 via-white to-orange-50 dark:from-green-950 dark:via-slate-950 dark:to-orange-950 transition-colors duration-300">
      <ThemeToggle />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        {/* Header */}
        <header className="text-center mb-8 sm:mb-12 animate-fade-in">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-orange-800 dark:text-orange-300 mb-2 text-pretty">
            Add A New Sabji
          </h1>
          <p className="text-base sm:text-lg text-green-700 dark:text-green-300">
            Share your favorite vegetable dish with the community
          </p>
        </header>

        {/* Form Container */}
        <div className="w-full max-w-xs sm:max-w-sm mx-auto bg-white dark:bg-slate-800 rounded-2xl shadow-lg hover:shadow-2xl p-6 sm:p-8 lg:p-10 transition-all duration-300 animate-slide-up">
          {success && (
            <div className="mb-6 p-4 bg-green-100 dark:bg-green-900/30 border-l-4 border-green-600 dark:border-green-500 text-green-800 dark:text-green-300 rounded-lg animate-slide-down">
              <p className="font-semibold text-sm sm:text-base">Success!</p>
              <p className="text-xs sm:text-sm">Your sabji has been added. Redirecting...</p>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 border-l-4 border-red-600 dark:border-red-500 text-red-800 dark:text-red-300 rounded-lg animate-slide-down">
              <p className="font-semibold text-sm sm:text-base">Error</p>
              <p className="text-xs sm:text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-7">
            {/* Name Input */}
            <div className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
              <label htmlFor="name" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Sabji Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Aloo Gobi"
                className="w-full px-4 sm:px-5 py-2.5 sm:py-3 border-2 border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:border-orange-500 dark:focus:border-orange-400 focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-900/50 transition-all duration-300 text-sm sm:text-base hover:border-gray-300 dark:hover:border-slate-500"
              />
            </div>

            {/* Image URL Input */}
            <div className="animate-fade-in" style={{ animationDelay: "0.2s" }}>
              <label htmlFor="imageUrl" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Image URL *
              </label>
              <input
                type="url"
                id="imageUrl"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleInputChange}
                placeholder="https://example.com/image.jpg"
                className="w-full px-4 sm:px-5 py-2.5 sm:py-3 border-2 border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:border-orange-500 dark:focus:border-orange-400 focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-900/50 transition-all duration-300 text-sm sm:text-base hover:border-gray-300 dark:hover:border-slate-500"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">Enter the full URL of the sabji image</p>
            </div>

            {/* Category Select */}
            <div className="animate-fade-in" style={{ animationDelay: "0.3s" }}>
              <Label htmlFor="category" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Category (Optional)
              </Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value as Category })}>
                <SelectTrigger id="category" className="w-full">
                  <SelectValue placeholder="Select a category" />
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

            {/* Image Preview */}
            {formData.imageUrl && (
              <div className="bg-gray-50 dark:bg-slate-700/50 rounded-lg p-4 sm:p-5 border-2 border-dashed border-gray-200 dark:border-slate-600 animate-fade-in">
                <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-3">Preview:</p>
                <div className="overflow-hidden rounded-lg bg-gray-100 dark:bg-slate-600">
                  <img
                    src={formData.imageUrl || "/placeholder.svg"}
                    alt="Preview"
                    className="w-full h-32 sm:h-40 object-cover hover:scale-105 transition-transform duration-300 animate-image-fade-in"
                    onError={(e) => {
                      ;(e.target as HTMLImageElement).src = "/image-error.png"
                    }}
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 dark:from-orange-600 dark:to-orange-700 dark:hover:from-orange-700 dark:hover:to-orange-800 text-white py-2.5 sm:py-3 font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 text-sm sm:text-base"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span>✨</span>
                  Adding...
                </span>
              ) : (
                "Add Sabji"
              )}
            </Button>
          </form>

          {/* Navigation */}
          <div className="mt-6 sm:mt-8 text-center animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-4">Or go back to pick a sabji</p>
            <Button
              asChild
              variant="outline"
              className="w-full border-2 border-green-600 dark:border-green-400 text-green-700 dark:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/30 bg-transparent transition-all duration-300 hover:scale-105 text-sm sm:text-base"
            >
              <Link href="/">Back to Picker</Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  )
}
