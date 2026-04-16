import { auth } from "@/lib/auth"
import { getUserFollowsAndLive } from "@/lib/twitch"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      )
    }

    const accessToken = (session.user as unknown as { accessToken: string }).accessToken
    
    if (!accessToken) {
      return NextResponse.json(
        { error: "No access token" },
        { status: 401 }
      )
    }

    const clientId = process.env.AUTH_TWITCH_ID!
    const result = await getUserFollowsAndLive(accessToken, clientId)

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error fetching streams:", error)
    return NextResponse.json(
      { error: "Failed to fetch streams" },
      { status: 500 }
    )
  }
}