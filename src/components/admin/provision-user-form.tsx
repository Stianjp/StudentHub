"use client";

import { useFormState, useFormStatus } from "react-dom";
import { AtSign, Send } from "lucide-react";

import { provisionUserAction } from "@/app/auth/actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState = { status: "idle", message: null } as const;

export function ProvisionUserForm() {
  const [state, action] = useFormState(provisionUserAction, initialState);

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">E-post til bedriften</Label>
        <Input id="email" name="email" type="email" placeholder="kontakt@bedrift.no" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Midlertidig passord</Label>
        <Input id="password" name="password" type="password" minLength={8} placeholder="Minst 8 tegn" required />
        <p className="text-xs text-muted-foreground">Brukeren må bytte passord ved første pålogging.</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="companySlug">Slug (valgfritt)</Label>
        <Input id="companySlug" name="companySlug" placeholder="knyttes til bedrift, f.eks equinor" />
      </div>
      {state.message && (
        <Alert variant={state.status === "error" ? "destructive" : "default"}>
          <AlertTitle>{state.status === "error" ? "Feil" : "OK"}</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      <AtSign className="mr-2 h-4 w-4" />
      {pending ? "Oppretter..." : "Opprett bruker"}
    </Button>
  );
}
