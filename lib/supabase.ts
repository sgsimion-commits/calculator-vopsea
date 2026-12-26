import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hyqjavlhjnpisqearmko.supabase.co';
const supabaseAnonKey = 'sb_publishable_eW544TS6n7f_r6T8vkJnLQ_G3kfgdxq';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
