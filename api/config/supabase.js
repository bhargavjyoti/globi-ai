import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
  console.warn('Warning: SUPABASE_URL or SUPABASE_SECRET_KEY is missing from environment variables.');
}

// Initialize Supabase Client
const supabase = createClient(supabaseUrl, supabaseSecretKey);

export default supabase;
