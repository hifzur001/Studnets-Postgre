import { sql } from '@/lib/db';
import { type NextRequest, NextResponse } from 'next/server';

async function ensureTableExists() {
    try {
        await sql`
      CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        age INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

        const columns = await sql`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'students' AND column_name = 'roll_no'
    `;

        if (columns.length > 0) {
            await sql`ALTER TABLE students DROP COLUMN IF EXISTS roll_no`;
            await sql`ALTER TABLE students ADD COLUMN IF NOT EXISTS email VARCHAR(255) UNIQUE`;
        }
    } catch (error) {
        console.error('Error creating table:', error);
        throw error;
    }
}

export async function POST(request: NextRequest) {
    try {
        await ensureTableExists();

        const { name, email, age } = await request.json();

        if (!name || !email || !age) {
            return NextResponse.json(
                { error: 'Name, email, and age are required' },
                { status: 400 }
            );
        }

        const result = await sql`
      INSERT INTO students (name, email, age)
      VALUES (${name}, ${email}, ${age})
      RETURNING *
    `;

        return NextResponse.json(result[0]);
    } catch (error: any) {
        console.error('Error creating student:', error);

        if (error.message?.includes('duplicate key')) {
            return NextResponse.json(
                { error: 'Email already exists' },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to create student' },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        await ensureTableExists();

        const students = await sql`
      SELECT * FROM students 
      ORDER BY created_at DESC
    `;

        return NextResponse.json(students);
    } catch (error) {
        console.error('Error fetching students:', error);
        return NextResponse.json(
            { error: 'Failed to fetch students' },
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest) {
    try {
        await ensureTableExists();

        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { error: 'Student ID is required' },
                { status: 400 }
            );
        }

        const { name, email, age } = await request.json();

        if (!name || !email || !age) {
            return NextResponse.json(
                { error: 'Name, email, and age are required' },
                { status: 400 }
            );
        }

        const result = await sql`
      UPDATE students 
      SET name = ${name}, email = ${email}, age = ${age}
      WHERE id = ${id}
      RETURNING *
    `;

        if (result.length === 0) {
            return NextResponse.json(
                { error: 'Student not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(result[0]);
    } catch (error: any) {
        console.error('Error updating student:', error);

        if (error.message?.includes('duplicate key')) {
            return NextResponse.json(
                { error: 'Email already exists' },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to update student' },
            { status: 500 }
        );
    }
}

export async function DELETE(request: NextRequest) {
    try {
        await ensureTableExists();

        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { error: 'Student ID is required' },
                { status: 400 }
            );
        }

        const result = await sql`
      DELETE FROM students 
      WHERE id = ${id}
      RETURNING *
    `;

        if (result.length === 0) {
            return NextResponse.json(
                { error: 'Student not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ message: 'Student deleted successfully' });
    } catch (error) {
        console.error('Error deleting student:', error);
        return NextResponse.json(
            { error: 'Failed to delete student' },
            { status: 500 }
        );
    }
}
