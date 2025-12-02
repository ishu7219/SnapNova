
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://tbdsrycwdoiquqszgdqm.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRiZHNyeWN3ZG9pcXVxc3pnZHFtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMyMzA3MjgsImV4cCI6MjA3ODgwNjcyOH0.4QeX1j-X9oL5tJn0R4nbdm0bx_e3qoh_4fOze6T_iGQ";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
