import Image from "next/image"
import { TwitchStream } from "@/types"

interface StreamCardProps {
  stream: TwitchStream
}

export function StreamCard({ stream }: StreamCardProps) {
  const thumbnailUrl = stream.thumbnail_url
    .replace("{width}", "320")
    .replace("{height}", "180")

  return (
    <a
      href={`https://www.twitch.tv/${stream.user_login}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-lg border border-border bg-card overflow-hidden transition-colors hover:bg-card/80"
    >
      <div className="relative aspect-video">
        <Image
          src={thumbnailUrl}
          alt={stream.title}
          fill
          className="object-cover"
        />
        <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-medium px-1.5 py-0.5 rounded">
          LIVE
        </div>
        <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded">
          {stream.viewer_count.toLocaleString()} viewers
        </div>
      </div>
      <div className="p-3">
        <h3 className="font-semibold truncate text-card-foreground">
          {stream.user_name}
        </h3>
        <p className="text-sm text-muted-foreground truncate">
          {stream.title}
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          {stream.game_name}
        </p>
      </div>
    </a>
  )
}