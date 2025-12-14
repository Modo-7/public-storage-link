
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nyrycnbqqzvyrgjnnfws.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im55cnljbmJxcXp2eXJnam5uZndzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2NDI0MzEsImV4cCI6MjA4MTIxODQzMX0.xb5BYacWZhd06OZvVnEPeSHDLlUm0OsVatLqeFLHQ8Y';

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
