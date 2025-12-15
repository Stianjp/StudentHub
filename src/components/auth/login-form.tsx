"use client";

import { useMemo, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { loginWithPassword } from "@/app/auth/actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAdminAllowlist, getAdminDomain } from "@/lib/auth";

const initialState = { status: "idle", message: null } as const;

export function LoginForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");

  const redirectTo = useMemo(() => searchParams.get("redirect") ?? "/admin", [searchParams]);

  const [state, action] = useFormState(loginWithPassword, initialState);

  const adminDomain = getAdminDomain();
  const allowlist = getAdminAllowlist().join(", ");
  const showWarning = redirectTo.startsWith("/admin") && (!email || !email.endsWith(`@${adminDomain}`));

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <div className="space-y-2">
        <Label htmlFor="email">E-post</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={`navn@${adminDomain}`}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Passord</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required placeholder="••••••••" />
      </div>
      {showWarning && (
        <Alert variant="destructive">
          <AlertTitle>Kun @oslostudenthub.no</AlertTitle>
          <AlertDescription>Adminpanelet er begrenset til: {allowlist}</AlertDescription>
        </Alert>
      )}
      {state.message && (
        <Alert variant={state.status === "error" ? "destructive" : "default"}>
          <AlertTitle>{state.status === "error" ? "Feil" : "OK"}</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      <SubmitButton />
      <div className="flex flex-col gap-1 text-xs text-muted-foreground">
        <Link href="/register" className="underline">
          Registrer bruker
        </Link>
        <Link href="/forgot-password" className="underline">
          Glemt passord?
        </Link>
      </div>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      <LogIn className="mr-2 h-4 w-4" />
      {pending ? "Logger inn..." : "Logg inn"}
    </Button>
  );
}
