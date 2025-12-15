"use client";

import { useFormState, useFormStatus } from "react-dom";
import { PlusCircle } from "lucide-react";

import { createDebateAction } from "@/app/admin/actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState = { status: "idle", message: null } as const;

export function CreateDebateForm() {
  const [state, action] = useFormState(createDebateAction, initialState);

  return (
    <form action={action} className="space-y-4">
      <div>
        <Label htmlFor="debate-title">Tittel</Label>
        <Input id="debate-title" name="title" placeholder="AI i regulerte næringer" required />
      </div>
      <div>
        <Label htmlFor="debate-desc">Beskrivelse</Label>
        <Textarea id="debate-desc" name="description" placeholder="Hva ønsker vi å diskutere?" required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="capacity">Kapasitet</Label>
          <Input id="capacity" name="capacity" type="number" min={1} defaultValue={4} required />
        </div>
        <div>
          <Label htmlFor="start-time">Start</Label>
          <Input id="start-time" name="startTime" type="datetime-local" required />
        </div>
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
    <Button className="w-full" type="submit" disabled={pending}>
      <PlusCircle className="mr-2 h-4 w-4" />
      {pending ? "Lagrer..." : "Opprett"}
    </Button>
  );
}
