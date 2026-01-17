import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { CreatePost } from "@/components/flow/create-post"

export default async function CreatePostPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return <CreatePost userId={user.id} />
}
