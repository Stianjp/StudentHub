import { ShieldCheck } from "lucide-react";

import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ChangePasswordPage() {
  return (
    <div className="container flex min-h-[70vh] items-center justify-center py-16">
      <Card className="w-full max-w-md bg-card/80">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="rounded-2xl bg-primary/15 p-2 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <CardTitle>Bytt passord</CardTitle>
              <CardDescription>Fullfør første pålogging ved å sette ditt eget passord.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}
