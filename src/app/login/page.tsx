import { Lock } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <div className="container flex min-h-[70vh] items-center justify-center py-16">
      <Card className="w-full max-w-md bg-card/80">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="rounded-2xl bg-primary/15 p-2 text-primary">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <CardTitle>Logg inn</CardTitle>
              <CardDescription>Kun brukere på @oslostudenthub.no får tilgang til adminpanelet.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </div>
  );
}
