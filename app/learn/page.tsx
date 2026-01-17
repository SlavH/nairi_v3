import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { LearnDashboard } from "@/components/learn/learn-dashboard"

export default async function LearnPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch user's learning data
  const [coursesResult, skillsResult, pathsResult] = await Promise.all([
    supabase
      .from("courses")
      .select("*, lessons(count)")
      .eq("is_published", true)
      .order("created_at", { ascending: false }),
    supabase.from("user_skills").select("*, skill_nodes(*)").eq("user_id", user.id),
    supabase.from("learning_paths").select("*").eq("is_published", true).order("order_index", { ascending: true }),
  ])

  // Fetch user progress
  const { data: progressData } = await supabase
    .from("user_lesson_progress")
    .select("*, lessons(*, courses(*))")
    .eq("user_id", user.id)
    .eq("completed", true)

  return (
    <LearnDashboard
      courses={coursesResult.data || []}
      userSkills={skillsResult.data || []}
      learningPaths={pathsResult.data || []}
      completedLessons={progressData || []}
      userId={user.id}
    />
  )
}
