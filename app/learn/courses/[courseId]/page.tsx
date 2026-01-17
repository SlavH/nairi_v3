import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { CourseDetail } from "@/components/learn/course-detail"

export default async function CoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: course } = await supabase.from("courses").select("*, lessons(*)").eq("id", courseId).single()

  if (!course) {
    notFound()
  }

  // Get user's progress for this course
  const { data: progress } = await supabase
    .from("user_lesson_progress")
    .select("*")
    .eq("user_id", user.id)
    .in("lesson_id", course.lessons?.map((l: { id: string }) => l.id) || [])

  return <CourseDetail course={course} progress={progress || []} userId={user.id} />
}
