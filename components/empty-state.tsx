import { CctvOff } from "lucide-react"

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <CctvOff className="h-12 w-12 text-muted-foreground mb-4" />
      <h3 className="text-lg font-semibold text-foreground">No channels live</h3>
      <p className="text-sm text-muted-foreground mt-1">
        None of your followed channels are currently streaming.
      </p>
    </div>
  )
}