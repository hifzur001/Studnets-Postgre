import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export { sql }

export interface Student {
  id: number
  name: string
  email: string
  age: number
  created_at: string
}
