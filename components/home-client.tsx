"use client"

import { useState, useEffect } from "react"
import { signOut } from "@/lib/auth"
import { StreamCard } from "@/components/stream-card"
import { EmptyState } from "@/components/empty-state"
import { CsvUpload } from "@/components/csv-upload"
import { Button } from "@/components/ui/button"
import { Radio, RefreshCw, Trash2 } from "lucide-react"
import { TwitchStream } from "@/types"

interface HomeClientProps {
  user: {
    name?: string | null
    email?: string | null
    image?: string | null
    accessToken?: string
  }
}

const STORAGE_KEY = "streaminger_channels"

export function HomeClient({ user }: HomeClientProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [liveStreams, setLiveStreams] = useState<TwitchStream[]>([])
  const [savedUsernames, setSavedUsernames] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const usernames = JSON.parse(stored)
        setSavedUsernames(usernames)
        if (usernames.length > 0) {
          fetchStreams(usernames)
        }
      } catch (e) {
        console.error("Error loading stored channels:", e)
      }
    }
  }, [])

  const fetchStreams = async (usernames: string[]) => {
    if (!user.accessToken) return

    setIsLoading(true)
    setError(null)
    console.log("Fetching streams for", usernames.length, "usernames")
    console.log("First 10 usernames:", usernames.slice(0, 10))

    try {
      const res = await fetch("/api/streams-by-usernames", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usernames }),
      })

      console.log("Response status:", res.status)

      if (!res.ok) {
        const errorData = await res.json()
        console.error("API error:", errorData)
        setError(errorData.error || "Failed to fetch streams")
        return
      }

      const data = await res.json()
    console.log("Streams response:", data)
    
    if (data.error) {
      setError(data.error)
      return
    }
    
    setLiveStreams(data.streams || [])
    } catch (error) {
      console.error("Error fetching streams:", error)
      setError("Failed to fetch streams")
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpload = (usernames: string[]) => {
    console.log("Upload received:", usernames.length, "usernames")
    console.log("First 5:", usernames.slice(0, 5))
    setSavedUsernames(usernames)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(usernames))
    fetchStreams(usernames)
  }

  const handleRefresh = () => {
    if (savedUsernames.length === 0) return
    setIsRefreshing(true)
    fetchStreams(savedUsernames).finally(() => setIsRefreshing(false))
  }

  const handleClear = () => {
    setSavedUsernames([])
    setLiveStreams([])
    setError(null)
    localStorage.removeItem(STORAGE_KEY)
  }

  const handleSignOut = async () => {
    await signOut({ redirectTo: "/" })
  }

  return (
    <div className="container py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-foreground">
            {user.name || user.email}
          </h1>
          <p className="text-sm text-muted-foreground">
            {liveStreams.length > 0 
              ? `${liveStreams.length} channels live`
              : savedUsernames.length > 0 
                ? `${savedUsernames.length} channels monitored`
                : "Import your follows to get started"
            }
          </p>
        </div>
        <div className="flex gap-2">
          {savedUsernames.length > 0 && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isRefreshing || isLoading}
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleClear}
                disabled={isLoading}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Clear
              </Button>
            </>
          )}
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            Sign out
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive rounded-lg text-destructive text-sm">
          {error}
        </div>
      )}

      {savedUsernames.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Radio className="h-12 w-12 text-[#9146ff] mb-4" />
          <h2 className="text-lg font-semibold text-foreground mb-2">
            Import your follows
          </h2>
          <p className="text-sm text-muted-foreground mb-6 text-center max-w-md">
            Create a text file with one username per line and upload it here.
            Or export from{" "}
            <a 
              href="https://www.twitchtools.com/followers" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              twitchtools.com/followers
            </a>
          </p>
          <CsvUpload onUpload={handleUpload} isLoading={isLoading} />
        </div>
      ) : isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      ) : liveStreams.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {liveStreams.map((stream) => (
            <StreamCard key={stream.id} stream={stream} />
          ))}
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  )
}