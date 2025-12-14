
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jofzqfybshuyakripegz.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpvZnpxZnlic2h1eWFrcmlwZWd6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2OTYyMDYsImV4cCI6MjA4MTI3MjIwNn0.eJOr35KIyG7hiGNANJoFmA9ybccdGtrTYnmgbH6yYnA';

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Tip = {
  id: number;
  created_at: string;
  title: string;
  slug: string;
  description?: string;
  iframe?: string;
  download_url?: string;
  image_url?: string;
};
