/*
  # Betting Tips Application Schema
  
  This migration creates the complete database schema for the BetMaster betting tips application.
  
  ## 1. New Tables
  
  ### `profiles`
  - `id` (uuid, primary key) - References auth.users(id)
  - `full_name` (text) - User's full name
  - `email` (text) - User's email address
  - `status` (text, default: 'pending') - Account approval status ('pending' | 'approved')
  - `created_at` (timestamptz) - Account creation timestamp
  
  ### `predictions`
  - `id` (uuid, primary key) - Unique prediction identifier
  - `title` (text) - Match title (e.g., "Man Utd vs Arsenal")
  - `league` (text) - League name
  - `match_date` (date) - Date of the match
  - `tip` (text) - Betting tip (e.g., "Over 2.5 Goals")
  - `odds` (text) - Betting odds
  - `type` (text) - Prediction tier ('free' | 'vip')
  - `result` (text, nullable) - Outcome ('win' | 'loss' | null for pending)
  - `is_history` (boolean, default: false) - Whether prediction is archived
  - `created_at` (timestamptz) - Prediction creation timestamp
  
  ## 2. Security (Row Level Security)
  
  ### profiles table:
  - Users can read their own profile
  - Only authenticated users can insert their own profile (via trigger)
  - Users can update their own profile
  
  ### predictions table:
  - Anyone can read predictions (frontend handles VIP filtering)
  - No direct insert/update/delete permissions (admin only via service role)
  
  ## 3. Important Notes
  - User registration creates both auth.users and profiles records
  - Status defaults to 'pending' and must be approved by admin
  - VIP access is controlled on frontend based on status
  - Admin operations use service role key
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  status text DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'approved')),
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create predictions table
CREATE TABLE IF NOT EXISTS predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  league text NOT NULL,
  match_date date NOT NULL,
  tip text NOT NULL,
  odds text NOT NULL,
  type text NOT NULL CHECK (type IN ('free', 'vip')),
  result text CHECK (result IN ('win', 'loss') OR result IS NULL),
  is_history boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;

-- Profiles RLS Policies
CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile on signup"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Predictions RLS Policies (public read access)
CREATE POLICY "Anyone can read predictions"
  ON predictions
  FOR SELECT
  TO public
  USING (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);
CREATE INDEX IF NOT EXISTS idx_predictions_type ON predictions(type);
CREATE INDEX IF NOT EXISTS idx_predictions_is_history ON predictions(is_history);
CREATE INDEX IF NOT EXISTS idx_predictions_created_at ON predictions(created_at DESC);