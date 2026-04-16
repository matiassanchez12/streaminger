import { auth } from "@/lib/auth"
import { getLiveStreamsFromUsernames } from "@/lib/twitch"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const accessToken = (session.user as unknown as { accessToken: string }).accessToken
    
    if (!accessToken) {
      return NextResponse.json({ error: "No access token" }, { status: 401 })
    }

    const clientId = process.env.AUTH_TWITCH_ID!
    const { usernames } = await request.json()

    console.log("API received usernames:", usernames?.length, "first 5:", usernames?.slice(0, 5))

    if (!usernames || !Array.isArray(usernames)) {
      return NextResponse.json({ error: "Invalid usernames" }, { status: 400 })
    }

    const streams = await getLiveStreamsFromUsernames(accessToken, clientId, usernames)

    return NextResponse.json({ streams })
  } catch (error) {
    console.error("Error fetching streams:", error)
    return NextResponse.json({ error: "Failed to fetch streams" }, { status: 500 })
  }
}