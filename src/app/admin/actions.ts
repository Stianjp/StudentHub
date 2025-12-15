"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createSupabaseServerClient } from "@/lib/supabase/server";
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
