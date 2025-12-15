"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { isAdminEmail } from "@/lib/auth";
import { createSupabaseServerClient, createSupabaseSessionClient } from "@/lib/supabase/server";

type ActionState =
  | { status: "idle"; message: string | null }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  redirectTo: z.string().optional()
});

export async function loginWithPassword(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    redirectTo: formData.get("redirectTo")
  });

  if (!parsed.success) {
    return { status: "error", message: "Ugyldig e-post eller passord" };
  }

  const { email, password, redirectTo } = parsed.data;
  const supabase = createSupabaseSessionClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { status: "error", message: "Feil e-post eller passord" };
  }

  if (redirectTo?.startsWith("/admin") && !isAdminEmail(email)) {
    await supabase.auth.signOut();
    return { status: "error", message: "Kun @oslostudenthub.no er tillatt for admin." };
  }

  redirect(redirectTo || "/company");
}

export async function logoutAction() {
  const supabase = createSupabaseSessionClient();
  await supabase.auth.signOut();
  redirect("/login");
}

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Passord må være minst 8 tegn"),
  redirectTo: z.string().optional()
});

export async function registerWithPassword(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    redirectTo: formData.get("redirectTo")
  });

  if (!parsed.success) {
    return { status: "error", message: parsed.error.errors[0]?.message ?? "Ugyldige felter" };
  }

  const { email, password, redirectTo } = parsed.data;
  const role = isAdminEmail(email) ? "admin" : "company";

  const supabaseAdmin = createSupabaseServerClient();
  const createResult = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      role,
      company_slug: null,
      must_change_password: false
    }
  });

  if (createResult.error) {
    return {
      status: "error",
      message: createResult.error.message.includes("User already registered")
        ? "Brukeren finnes allerede. Logg inn i stedet."
        : "Kunne ikke opprette bruker"
    };
  }

  const sessionClient = createSupabaseSessionClient();
  const { error } = await sessionClient.auth.signInWithPassword({ email, password });
  if (error) {
    return { status: "error", message: "Bruker ble opprettet, men innlogging feilet." };
  }

  if (role === "admin" && !isAdminEmail(email)) {
    await sessionClient.auth.signOut();
    return { status: "error", message: "Kun @oslostudenthub.no kan være admin." };
  }

  redirect(redirectTo || (role === "admin" ? "/admin" : "/company"));
}

const passwordSchema = z.object({
  password: z.string().min(8, "Passord må være minst 8 tegn"),
  redirectTo: z.string().optional()
});

export async function updatePasswordAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = passwordSchema.safeParse({
    password: formData.get("password"),
    redirectTo: formData.get("redirectTo")
  });

  if (!parsed.success) {
    return { status: "error", message: parsed.error.errors[0]?.message ?? "Ugyldig passord" };
  }

  const supabase = createSupabaseSessionClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Ingen innlogget bruker" };
  }

  const { password, redirectTo } = parsed.data;

  const { error } = await supabase.auth.updateUser({
    password,
    data: { ...user.user_metadata, must_change_password: false }
  });

  if (error) {
    return { status: "error", message: "Kunne ikke oppdatere passord" };
  }

  revalidatePath("/admin");
  revalidatePath("/company");
  redirect(redirectTo || "/company");
}

const resetSchema = z.object({
  email: z.string().email()
});

export async function sendPasswordResetAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = resetSchema.safeParse({
    email: formData.get("email")
  });

  if (!parsed.success) {
    return { status: "error", message: "Oppgi en gyldig e-post" };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const redirectTo = `${siteUrl}/change-password`;

  const supabase = createSupabaseSessionClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo
  });

  if (error) {
    return { status: "error", message: "Kunne ikke sende e-post for passordbytte" };
  }

  return { status: "success", message: "E-post for tilbakestilling er sendt dersom brukeren finnes." };
}

const provisionSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Passord må være minst 8 tegn"),
  companySlug: z.string().optional()
});

export async function provisionUserAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = provisionSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    companySlug: formData.get("companySlug") || undefined
  });

  if (!parsed.success) {
    return { status: "error", message: parsed.error.errors[0]?.message ?? "Ugyldige felter" };
  }

  const authClient = createSupabaseSessionClient();
  const {
    data: { user }
  } = await authClient.auth.getUser();

  if (!user || !isAdminEmail(user.email)) {
    return { status: "error", message: "Kun admin kan opprette brukere" };
  }

  const supabase = createSupabaseServerClient();
  const { email, password, companySlug } = parsed.data;

  const { error, data } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      role: "company",
      company_slug: companySlug,
      must_change_password: true
    }
  });

  if (error || !data.user) {
    return { status: "error", message: "Kunne ikke opprette bruker" };
  }

  const linkResult = await supabase.auth.admin.generateLink({
    type: "recovery",
    email
  });

  const resetLink = linkResult.data?.action_link;

  return {
    status: "success",
    message: resetLink ? `Bruker opprettet. Del lenken for å sette nytt passord: ${resetLink}` : "Bruker opprettet."
  };
}
