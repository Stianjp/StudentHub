"use client";

import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { UserPlus } from "lucide-react";

import { registerWithPassword } from "@/app/auth/actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAdminDomain } from "@/lib/auth";

const initialState = { status: "idle", message: null } as const;

export function RegisterForm() {
  const [state, action] = useFormState(registerWithPassword, initialState);
  const adminDomain = getAdminDomain();

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">E-post</Label>
        <Input id="email" name="email" type="email" required placeholder={`navn@${adminDomain}`} autoComplete="email" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Passord</Label>
        <Input id="password" name="password" type="password" required minLength={8} placeholder="Minst 8 tegn" />
      </div>
      {state.message && (
        <Alert variant={state.status === "error" ? "destructive" : "default"}>
          <AlertTitle>{state.status === "error" ? "Feil" : "OK"}</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      <SubmitButton />
      <p className="text-xs text-muted-foreground">
        Brukere på @{adminDomain} blir admin. Andre e-poster blir bedriftstilgang.
      </p>
      <p className="text-xs text-muted-foreground">
        Har du bruker?{" "}
        <Link href="/login" className="underline">
          Logg inn
        </Link>
      </p>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      <UserPlus className="mr-2 h-4 w-4" />
      {pending ? "Registrerer..." : "Registrer bruker"}
    </Button>
  );
}
