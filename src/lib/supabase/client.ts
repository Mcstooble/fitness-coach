import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env and fill in your Supabase project values.',
  )
}

// Anon key only — safe to ship to the client because every table is RLS-gated.
// The service role key and OpenAI key never appear in frontend code.
// Add back `createClient<Database>` once src/types/db.ts holds real generated types.
export const supabase = createClient(url, anonKey)
