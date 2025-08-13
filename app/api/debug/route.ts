import { sql } from "@/lib/db"

export async function GET() {
  try {
    const students = await sql`SELECT * FROM students ORDER BY created_at DESC`

    return Response.json({
      success: true,
      count: students.length,
      students: students,
    })
  } catch (error) {
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
