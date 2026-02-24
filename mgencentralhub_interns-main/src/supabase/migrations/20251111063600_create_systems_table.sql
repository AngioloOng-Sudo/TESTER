/*
  # Create systems table for managing enterprise systems

  1. New Tables
    - `systems`
      - `id` (uuid, primary key)
      - `title` (text, system name)
      - `description` (text, system description)
      - `category` (text, department category)
      - `icon_name` (text, icon identifier)
      - `color` (text, Tailwind color class)
      - `is_favorite` (boolean, favorite flag)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `systems` table
    - Add policy for public read access
    - Add policy for public insert/update/delete (for demo purposes)

  3. Notes
    - This is a simplified demo schema without user authentication
    - In production, add user_id to restrict data per user
*/

CREATE TABLE IF NOT EXISTS systems (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  icon_name text NOT NULL,
  color text NOT NULL,
  is_favorite boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE systems ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access"
  ON systems FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert"
  ON systems FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update"
  ON systems FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete"
  ON systems FOR DELETE
  USING (true);

CREATE INDEX idx_systems_category ON systems(category);
CREATE INDEX idx_systems_is_favorite ON systems(is_favorite);
