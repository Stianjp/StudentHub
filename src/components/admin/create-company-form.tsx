"use client";

import { useEffect, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";

import { createCompanyAction, type CreateCompanyState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Package, CompanyStatus } from "@/lib/supabase/types";
import { cn, slugify } from "@/lib/utils";

const statusOptions: { value: CompanyStatus; label: string }[] = [
  { value: "draft", label: "Kladd" },
  { value: "awaiting_contract", label: "Venter kontrakt" },
  { value: "active", label: "Aktiv" },
  { value: "completed", label: "Fullført" }
];

const initialState: CreateCompanyState = { status: "idle", message: null };

export function CreateCompanyForm({ packages }: { packages: Package[] }) {
  const [formState, formAction] = useFormState(createCompanyAction, initialState);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugLocked, setSlugLocked] = useState(false);

  useEffect(() => {
    if (!slugLocked) {
      setSlug(slugify(name));
    }
  }, [name, slugLocked]);

  useEffect(() => {
    if (formState.status === "success") {
      setName("");
      setSlug("");
      setSlugLocked(false);
    }
  }, [formState]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Bedriftsnavn</Label>
        <Input
          id="name"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Equinor ASA"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          name="slug"
          value={slug}
          onChange={(event) => {
            setSlugLocked(true);
            setSlug(event.target.value);
          }}
          placeholder="equinor"
          required
        />
        <p className="text-xs text-muted-foreground">Brukes i URL og Supabase slug-feltet.</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="packageId">Pakke</Label>
        <select
          id="packageId"
          name="packageId"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          defaultValue=""
        >
          <option value="">Velg pakke senere</option>
          {packages.map((pkg) => (
            <option key={pkg.id} value={pkg.id}>
              {pkg.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <select
          id="status"
          name="status"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          defaultValue="awaiting_contract"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      {formState.message && (
        <p
          className={cn("text-sm", {
            "text-success-foreground": formState.status === "success",
            "text-destructive": formState.status === "error",
            "text-muted-foreground": formState.status === "idle"
          })}
        >
          {formState.message}
        </p>
      )}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "Lagrer..." : "Legg til bedrift"}
    </Button>
  );
}
