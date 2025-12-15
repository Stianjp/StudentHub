import { MailWarning } from "lucide-react";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  return (
    <div className="container flex min-h-[70vh] items-center justify-center py-16">
      <Card className="w-full max-w-md bg-card/80">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="rounded-2xl bg-primary/15 p-2 text-primary">
              <MailWarning className="h-5 w-5" />
            </span>
            <div>
              <CardTitle>Glemt passord</CardTitle>
              <CardDescription>Vi sender en lenke for å sette nytt passord.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ForgotPasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}
