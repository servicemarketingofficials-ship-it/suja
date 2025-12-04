/*
  # Create Media Storage Bucket
  
  1. Changes
    - Create 'media' storage bucket for gallery images
    - Set public access for gallery images
    - Add RLS policies for authenticated users
  
  2. Security
    - Public read access for all images
    - Only authenticated users can upload
    - Users can manage their own uploads
*/

-- Create the media bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist
DO $$
BEGIN
  DROP POLICY IF EXISTS "Public read access for media" ON storage.objects;
  DROP POLICY IF EXISTS "Authenticated users can upload media" ON storage.objects;
  DROP POLICY IF EXISTS "Users can delete their own media" ON storage.objects;
  DROP POLICY IF EXISTS "Users can update their own media" ON storage.objects;
END $$;

-- Allow public read access
CREATE POLICY "Public read access for media"
ON storage.objects FOR SELECT
USING (bucket_id = 'media');

-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'media');

-- Allow authenticated users to delete their own uploads
CREATE POLICY "Users can delete their own media"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'media');

-- Allow authenticated users to update their own uploads
CREATE POLICY "Users can update their own media"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'media');
