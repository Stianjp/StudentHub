"use client";

import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { MailWarning } from "lucide-react";

import { sendPasswordResetAction } from "@/app/auth/actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState = { status: "idle", message: null } as const;

export function ForgotPasswordForm() {
  const [state, action] = useFormState(sendPasswordResetAction, initialState);

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">E-post</Label>
        <Input id="email" name="email" type="email" required placeholder="din@epost.no" autoComplete="email" />
      </div>
      {state.message && (
        <Alert variant={state.status === "error" ? "destructive" : "default"}>
          <AlertTitle>{state.status === "error" ? "Feil" : "OK"}</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      <SubmitButton />
      <p className="text-xs text-muted-foreground">
        Husker du passordet?{" "}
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
      <MailWarning className="mr-2 h-4 w-4" />
      {pending ? "Sender..." : "Send lenke for nytt passord"}
    </Button>
  );
}
