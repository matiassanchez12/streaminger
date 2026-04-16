"use client"

import { useState, useRef } from "react"
import { Upload, FileText, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface CsvUploadProps {
  onUpload: (usernames: string[]) => void
  isLoading: boolean
}

export function CsvUpload({ onUpload, isLoading }: CsvUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const extractUsernames = (text: string): string[] => {
    const lines = text.split(/\r?\n/)
    const usernames: Set<string> = new Set()

    for (let i = 1; i < lines.length; i++) { // Start from 1 to skip header
      const line = lines[i].trim()
      if (!line) continue

      // CSV format: Channel ID,Channel Name,Followed At,Broadcaster Type,Follows You
      // We want the second column (Channel Name)
      const parts = line.split(',')
      
      if (parts.length >= 2) {
        // Second column is Channel Name
        const channelName = parts[1].trim().replace(/^"|"$/g, '')
        if (channelName && !channelName.match(/^\d+$/) && channelName.length < 50) {
          usernames.add(channelName.toLowerCase())
        }
      } else if (parts.length === 1) {
        // Single column - might be just username
        const username = parts[0].trim().replace(/^"|"$/g, '')
        if (username && !username.match(/^\d+$/) && username.length < 50) {
          usernames.add(username.toLowerCase())
        }
      }
    }

    const result = Array.from(usernames)
    console.log("Parsed usernames:", result.length, "example:", result.slice(0, 5))
    return result
  }

  const handleFile = (file: File) => {
    if (!file.name.endsWith(".csv") && !file.name.endsWith(".txt")) {
      alert("Please upload a CSV or TXT file")
      return
    }

    setFileName(file.name)

    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      const usernames = extractUsernames(text)
      console.log("Total usernames extracted:", usernames.length)
      onUpload(usernames)
    }
    reader.readAsText(file)
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  return (
    <div className="w-full max-w-md">
      <div
        className={`relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg transition-colors ${
          dragActive
            ? "border-primary bg-primary/10"
            : "border-border hover:border-muted-foreground"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.txt"
          className="hidden"
          onChange={handleChange}
          disabled={isLoading}
        />

        {isLoading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">Processing...</span>
          </div>
        ) : fileName ? (
          <div className="flex flex-col items-center gap-2">
            <FileText className="w-8 h-8 text-primary" />
            <span className="text-sm font-medium">{fileName}</span>
          </div>
        ) : (
          <label className="flex flex-col items-center gap-2 cursor-pointer">
            <Upload className="w-8 h-8 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Drop CSV/TXT or click to upload
            </span>
            <span className="text-xs text-muted-foreground">
              One username per line, or CSV with username column
            </span>
          </label>
        )}
      </div>

      {fileName && !isLoading && (
        <Button
          variant="outline"
          size="sm"
          className="mt-2 w-full"
          onClick={() => {
            setFileName(null)
            if (inputRef.current) inputRef.current.value = ""
          }}
        >
          Clear
        </Button>
      )}
    </div>
  )
}