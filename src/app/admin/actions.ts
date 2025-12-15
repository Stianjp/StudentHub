"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isAdminEmail } from "@/lib/auth";
import { createSupabaseServerClient, createSupabaseSessionClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(2, "Navn må være minst 2 tegn"),
  slug: z.string().min(2, "Slug må være minst 2 tegn"),
  packageId: z.string().uuid("Velg en gyldig pakke").optional().or(z.literal("")),
  status: z.enum(["draft", "awaiting_contract", "active", "completed"])
});

export type CreateCompanyState =
  | { status: "idle"; message: string | null }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

export async function createCompanyAction(prevState: CreateCompanyState, formData: FormData): Promise<CreateCompanyState> {
  const sessionClient = createSupabaseSessionClient();
  const {
    data: { user }
  } = await sessionClient.auth.getUser();

  if (!user || !isAdminEmail(user.email)) {
    return { status: "error", message: "Kun admin kan opprette bedrifter" };
  }

  const supabase = createSupabaseServerClient();
  const raw = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    packageId: formData.get("packageId"),
    status: formData.get("status")
  };

  const parsed = schema.safeParse({
    ...raw,
    slug: raw.slug ? slugify(String(raw.slug)) : slugify(String(raw.name ?? ""))
  });

  if (!parsed.success) {
    const firstError = parsed.error.errors[0]?.message ?? "Ugyldige felter";
    return { status: "error", message: firstError };
  }

  const { name, slug, status, packageId } = parsed.data;

  const { error } = await supabase.from("companies").insert({
    name,
    slug,
    status,
    package_id: packageId || null,
    tables_requested: 0,
    standing_tables_requested: 0,
    staff_count: 0
  });

  if (error) {
    return {
      status: "error",
      message: error.code === "23505" ? "Slug eller navn finnes allerede" : "Kunne ikke opprette bedrift"
    };
  }

  revalidatePath("/admin");
  return { status: "success", message: "Bedrift opprettet" };
}

const uploadSchema = z.object({
  folder: z.enum(["logos", "media", "floorplans"]),
  file: z.instanceof(File)
});

export async function uploadAssetAction(_: CreateCompanyState, formData: FormData): Promise<CreateCompanyState> {
  const sessionClient = createSupabaseSessionClient();
  const {
    data: { user }
  } = await sessionClient.auth.getUser();

  if (!user || !isAdminEmail(user.email)) {
    return { status: "error", message: "Kun admin kan laste opp filer" };
  }

  const parsed = uploadSchema.safeParse({
    folder: formData.get("folder"),
    file: formData.get("file")
  });

  if (!parsed.success) {
    return { status: "error", message: "Velg mappe og fil" };
  }

  const { folder, file } = parsed.data;
  const ext = (file.name.includes(".") ? file.name.split(".").pop() : "bin") || "bin";
  const safeName = slugify(file.name.replace(/\.[^/.]+$/, ""));
  const path = `${folder}/${safeName}-${Date.now()}.${ext}`;

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.storage.from("assets").upload(path, file, {
    contentType: file.type,
    upsert: true
  });

  if (error) {
    return { status: "error", message: error.message ?? "Kunne ikke laste opp" };
  }

  return { status: "success", message: `Lastet opp til ${path}` };
}

const debateSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(5),
  capacity: z.coerce.number().int().min(1),
  startTime: z.string().min(5)
});

export async function createDebateAction(_: CreateCompanyState, formData: FormData): Promise<CreateCompanyState> {
  const sessionClient = createSupabaseSessionClient();
  const {
    data: { user }
  } = await sessionClient.auth.getUser();

  if (!user || !isAdminEmail(user.email)) {
    return { status: "error", message: "Kun admin kan opprette debatter" };
  }

  const parsed = debateSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    capacity: formData.get("capacity"),
    startTime: formData.get("startTime")
  });

  if (!parsed.success) {
    return { status: "error", message: parsed.error.errors[0]?.message ?? "Ugyldige felter" };
  }

  const { title, description, capacity, startTime } = parsed.data;

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("debates").insert({
    title,
    description,
    capacity,
    start_time: new Date(startTime).toISOString()
  });

  if (error) {
    return { status: "error", message: "Kunne ikke opprette debatt" };
  }

  revalidatePath("/admin");
  revalidatePath("/company");
  return { status: "success", message: "Debatt opprettet" };
}
