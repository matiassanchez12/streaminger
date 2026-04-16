import { auth, signIn } from "@/lib/auth"
import { HomeClient } from "@/components/home-client"
import { Button } from "@/components/ui/button"
import { Radio } from "lucide-react"

export default async function Home() {
  const session = await auth()

  if (!session?.user) {
    return (
      <div className="container py-12">
        <div className="flex flex-col items-center justify-center text-center max-w-md mx-auto">
          <Radio className="h-16 w-16 text-[#9146ff] mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">
            See who's live
          </h1>
          <p className="text-muted-foreground mb-6">
            Connect your Twitch account to see which of your followed channels are currently streaming.
          </p>
          <form
            action={async () => {
              "use server"
              await signIn("twitch", { redirectTo: "/" })
            }}
          >
            <Button size="lg" className="bg-[#9146ff] hover:bg-[#772ce8]">
              <Radio className="mr-2 h-4 w-4" />
              Connect with Twitch
            </Button>
          </form>
        </div>
      </div>
    )
  }

  const user = session.user
  const accessToken = (user as unknown as { accessToken: string }).accessToken

  return (
    <HomeClient 
      user={{
        name: user.name,
        email: user.email,
        image: user.image,
        accessToken: accessToken
      }}
    />
  )
}