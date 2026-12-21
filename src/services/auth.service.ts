import { supabase } from "@/lib/supabase";

export async function registrarLector(
  email: string,
  password: string
) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/login`,
    },
  });

  if (error) throw error;

  return data;
}