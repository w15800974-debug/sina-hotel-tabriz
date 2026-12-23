import { createClient } from "./server";
import type { AdminUserProfile } from "@/lib/types";

/**
 * Verifies the authenticated user via Auth server (getUser) AND confirms
 * membership in public.admin_users (never trusts user_metadata).
 */
export async function getVerifiedAdmin(): Promise<{
  userId: string;
  email: string | null;
  profile: AdminUserProfile;
} | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_users")
    .select("user_id, full_name, role, created_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: profile as AdminUserProfile,
  };
}
