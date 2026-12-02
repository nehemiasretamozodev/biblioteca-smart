import { supabase } from "@/lib/supabase";

export async function cambiarContrasena(
  actual: string,
  nueva: string
) {
  const { error } = await supabase.auth.updateUser({
    current_password: actual,
    password: nueva,
  });

  if (error) throw error;
}