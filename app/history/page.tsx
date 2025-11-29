"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { ArrowLeft, Clock } from "lucide-react"

interface Sabji {
  id: string
  name: string
  imageUrl: string
  category?: string
  isFavorite?: boolean
}

interface HistoryItem {
  sabji: Sabji
  timestamp: number
}

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetchHistory = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/sabji?type=history")
      const data = await response.json()
      setHistory(data)
    } catch (error) {
      console.error("Error fetching history:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`
    return date.toLocaleDateString()
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  return (
    <main className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-pink-50 dark:from-purple-950 dark:via-slate-950 dark:to-pink-950 transition-colors duration-300">
      <ThemeToggle />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        {/* Header */}
        <header className="text-center mb-8 sm:mb-12 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Clock className="h-8 w-8 text-purple-600 dark:text-purple-400" />
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-purple-800 dark:text-purple-300 text-pretty">
              Pick History
            </h1>
          </div>
          <p className="text-base sm:text-lg text-purple-700 dark:text-purple-300 mb-6">
            Your recently picked sabjis
          </p>

          {/* Back Button */}
          <Button
            asChild
            variant="outline"
            className="border-2 border-purple-600 dark:border-purple-400 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/30 mb-8"
          >
            <Link href="/" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Picker
            </Link>
          </Button>
        </header>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-purple-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading history...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && history.length === 0 && (
          <div className="text-center py-12 animate-fade-in">
            <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">No history yet</p>
            <Button asChild className="bg-purple-600 hover:bg-purple-700">
              <Link href="/">Start Picking Sabjis</Link>
            </Button>
          </div>
        )}

        {/* History List */}
        {!loading && history.length > 0 && (
          <div className="max-w-2xl mx-auto space-y-4">
            {history.map((item, index) => (
              <div
                key={`${item.sabji.id}-${item.timestamp}`}
                className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl overflow-hidden transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center gap-4 p-4">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 dark:bg-slate-700">
                    <img
                      src={item.sabji.imageUrl || "/placeholder.svg"}
                      alt={item.sabji.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-grow min-w-0">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-gray-200 truncate">
                      {item.sabji.name}
                      {item.sabji.isFavorite && <span className="ml-2">⭐</span>}
                    </h3>
                    {item.sabji.category && (
                      <span className="inline-block px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-xs mt-1">
                        {item.sabji.category}
                      </span>
                    )}
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatTimestamp(item.timestamp)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Navigation */}
        <nav className="flex justify-center gap-3 sm:gap-4 mt-12">
          <Button
            asChild
            variant="outline"
            className="border-2 border-orange-600 dark:border-orange-400 text-orange-700 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/30 bg-transparent transition-all duration-300 hover:scale-105"
          >
            <Link href="/all-sabjis">View All Sabjis</Link>
          </Button>
        </nav>
      </div>
    </main>
  )
}
