/*
  # Create study notes table

  1. New Tables
    - `study_notes`
      - `id` (uuid, primary key) - Unique identifier for each note
      - `topic` (text) - The study topic entered by the user
      - `notes` (text) - The AI-generated study notes
      - `created_at` (timestamptz) - Timestamp when the note was created
      
  2. Security
    - Enable RLS on `study_notes` table
    - Add policy for public read access (since no auth is required initially)
    - Add policy for public insert access
*/

CREATE TABLE IF NOT EXISTS study_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic text NOT NULL,
  notes text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE study_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access"
  ON study_notes
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert access"
  ON study_notes
  FOR INSERT
  TO anon
  WITH CHECK (true);