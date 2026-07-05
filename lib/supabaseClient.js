import { createClient } from '@supabase/supabase-js';

// Client Supabase dibuat sekali dan dipakai ulang di semua function
// (memanfaatkan warm invocation di Vercel Serverless Functions)
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

export default supabase;
