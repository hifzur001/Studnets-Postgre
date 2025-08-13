-- Create students table for storing student information
CREATE TABLE IF NOT EXISTS students (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  roll_no VARCHAR(50) NOT NULL UNIQUE,
  age INTEGER NOT NULL CHECK (age > 0 AND age < 150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on roll_no for faster lookups
CREATE INDEX IF NOT EXISTS idx_students_roll_no ON students(roll_no);
