
import { supabase } from "./supabase";

export function testSupabase() {
  const { data } = supabase.storage
    .from("resources")
    .getPublicUrl("test.txt");

  console.log("Supabase conectado:", data.publicUrl);
}
