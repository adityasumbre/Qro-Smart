import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// We export a dummy client or actual client based on whether keys are provided.
// This allows the app to compile even if the user hasn't added the keys yet.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder'
);

export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);
