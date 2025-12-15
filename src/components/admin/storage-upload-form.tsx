"use client";

import { useFormState, useFormStatus } from "react-dom";
import { CloudUpload } from "lucide-react";

import { uploadAssetAction } from "@/app/admin/actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const initialState = { status: "idle", message: null } as const;

export function StorageUploadForm() {
  const [state, action] = useFormState(uploadAssetAction, initialState);

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="folder">Mappe</Label>
        <select
          id="folder"
          name="folder"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          defaultValue="logos"
        >
          <option value="logos">Logoer</option>
          <option value="media">Bilder til nettsiden</option>
          <option value="floorplans">Plantegning</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="file">Fil</Label>
        <input
          id="file"
          name="file"
          type="file"
          className="block w-full cursor-pointer rounded-md border border-dashed border-border bg-background px-3 py-10 text-sm"
          required
        />
        <p className="text-xs text-muted-foreground">PNG, JPG, SVG eller PDF. Lagres i Supabase-bucketen «assets».</p>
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
      <CloudUpload className="mr-2 h-4 w-4" />
      {pending ? "Laster opp..." : "Last opp"}
    </Button>
  );
}
