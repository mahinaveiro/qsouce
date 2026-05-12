"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  authSchema,
  onboardingSchema,
  resetPasswordSchema,
  updatePasswordSchema,
} from "@/lib/validation";
import { getSiteUrl, slugify } from "@/lib/utils";
import { seedSubspaces } from "@/lib/seed-data";

function formValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

export async function signInAction(formData: FormData) {
  const parsed = authSchema.safeParse({
    email: formValue(formData, "email"),
    password: formValue(formData, "password"),
  });

  if (!parsed.success) redirect("/auth?error=invalid-login");

  const supabase = await createServerSupabase();
  if (!supabase) redirect("/feed?devSeed=1");

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) redirect("/auth?error=login-failed");

  redirect(String(formData.get("next") || "/feed"));
}

export async function signUpAction(formData: FormData) {
  const parsed = authSchema.safeParse({
    email: formValue(formData, "email"),
    password: formValue(formData, "password"),
  });

  if (!parsed.success) redirect("/auth?error=invalid-signup");

  const supabase = await createServerSupabase();
  if (!supabase) redirect("/onboarding?devSeed=1");

  const username = slugify(parsed.data.email.split("@")[0]);
  const origin = (await headers()).get("origin") ?? getSiteUrl();
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: {
      emailRedirectTo: `${origin}/onboarding`,
      data: { username },
    },
  });

  if (error) redirect("/auth?error=signup-failed");

  if (data.user) {
    await supabase.from("profiles").upsert({
      id: data.user.id,
      username,
      display_name: username,
    });
  }

  redirect("/onboarding");
}

export async function forgotPasswordAction(formData: FormData) {
  const parsed = resetPasswordSchema.safeParse({ email: formValue(formData, "email") });
  if (!parsed.success) redirect("/auth?error=invalid-email");

  const supabase = await createServerSupabase();
  if (!supabase) redirect("/auth?message=dev-reset-ready");

  const origin = (await headers()).get("origin") ?? getSiteUrl();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/reset-password`,
  });

  redirect("/auth?message=reset-sent");
}

export async function updatePasswordAction(formData: FormData) {
  const parsed = updatePasswordSchema.safeParse({
    password: formValue(formData, "password"),
  });
  if (!parsed.success) redirect("/auth/reset-password?error=weak-password");

  const supabase = await createServerSupabase();
  if (!supabase) redirect("/settings/account?message=dev-password-updated");

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) redirect("/auth/reset-password?error=update-failed");

  redirect("/settings/account?message=password-updated");
}

export async function updateEmailAction(formData: FormData) {
  const email = formValue(formData, "email");
  const supabase = await createServerSupabase();
  if (!supabase) redirect("/settings/account?message=dev-email-updated");

  const { error } = await supabase.auth.updateUser({ email });
  if (error) redirect("/settings/account?error=email-update-failed");
  redirect("/settings/account?message=email-update-started");
}

export async function signOutAction() {
  const supabase = await createServerSupabase();
  if (supabase) await supabase.auth.signOut();
  redirect("/auth");
}

export async function signOutEverywhereAction() {
  const supabase = await createServerSupabase();
  if (supabase) await supabase.auth.signOut({ scope: "global" });
  redirect("/auth?message=logged-out-all");
}

export async function deleteAccountAction() {
  const supabase = await createServerSupabase();
  const admin = createAdminSupabase();
  if (!supabase || !admin) redirect("/settings/account?error=admin-env-required");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  await admin.auth.admin.deleteUser(user.id);
  redirect("/auth?message=account-deleted");
}

export async function completeOnboardingAction(formData: FormData) {
  const parsed = onboardingSchema.safeParse({
    preparingFor: formValue(formData, "preparingFor"),
    board: formValue(formData, "board"),
    group: formValue(formData, "group"),
    subjects: formData.getAll("subjects").map(String),
  });

  if (!parsed.success) redirect("/onboarding?error=invalid-onboarding");

  const defaultFollows = seedSubspaces
    .filter((subspace) => {
      const examMatch = subspace.categories.includes(parsed.data.preparingFor);
      const subjectMatch = parsed.data.subjects.some((subject) =>
        subspace.subjectTags.includes(subject),
      );
      return examMatch || subjectMatch;
    })
    .map((item) => item.id);

  const supabase = await createServerSupabase();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("profiles").update({
        preparing_for: parsed.data.preparingFor,
        board: parsed.data.board,
        group_name: parsed.data.group,
        onboarding_completed: true,
      }).eq("id", user.id);

      await supabase.from("subspace_members").upsert(
        defaultFollows.map((subspaceId) => ({
          user_id: user.id,
          subspace_id: subspaceId,
          status: "active",
          role: "member",
        })),
      );

      await supabase.from("subspace_follows").upsert(
        defaultFollows.map((subspaceId) => ({
          user_id: user.id,
          subspace_id: subspaceId,
        })),
      );
    }
  }

  revalidatePath("/feed");
  redirect("/feed?message=onboarding-complete");
}
