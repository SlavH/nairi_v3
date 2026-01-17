import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { FlowFeed } from "@/components/flow/flow-feed"

export default async function FlowPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch feed posts with author info
  const { data: posts } = await supabase
    .from("feed_posts")
    .select(
      `
      *,
      profiles:user_id(id, full_name, avatar_url),
      post_interactions(id, interaction_type, user_id)
    `,
    )
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(50)

  // Fetch saved posts for the user
  const { data: savedPosts } = await supabase.from("saved_posts").select("post_id").eq("user_id", user.id)

  // Fetch following list
  const { data: following } = await supabase.from("user_follows").select("following_id").eq("follower_id", user.id)

  return (
    <FlowFeed
      initialPosts={posts || []}
      savedPostIds={savedPosts?.map((s) => s.post_id) || []}
      followingIds={following?.map((f) => f.following_id) || []}
      userId={user.id}
    />
  )
}
