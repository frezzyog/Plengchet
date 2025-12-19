
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://grvojdnvkqihrotruswo.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdydm9qZG52a3FpaHJvdHJ1c3dvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYwOTg5MjYsImV4cCI6MjA4MTY3NDkyNn0.NwuIUiq2Nhm-NiEbeA3KEW7HysftvyTrxC2uoBEwadc';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
