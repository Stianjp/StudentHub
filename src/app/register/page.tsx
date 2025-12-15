import { UserPlus } from "lucide-react";

import { RegisterForm } from "@/components/auth/register-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function RegisterPage() {
  return (
    <div className="container flex min-h-[70vh] items-center justify-center py-16">
      <Card className="w-full max-w-md bg-card/80">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="rounded-2xl bg-primary/15 p-2 text-primary">
              <UserPlus className="h-5 w-5" />
            </span>
            <div>
              <CardTitle>Registrer bruker</CardTitle>
              <CardDescription>Admin: bruk @{`oslostudenthub.no`} for tilgang.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <RegisterForm />
        </CardContent>
      </Card>
    </div>
  );
}
