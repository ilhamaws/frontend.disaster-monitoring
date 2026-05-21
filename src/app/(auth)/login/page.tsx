import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { ShieldCheck } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="w-full max-w-md">
      {/* BNPB Branding */}
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-3">
          <ShieldCheck className="h-7 w-7 text-primary" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">
          BNPB Disaster Reporting
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Sistem Pelaporan Penanggulangan Bencana
        </p>
      </div>

      {/* Login Card */}
      <Card>
        <CardHeader>
          <CardTitle>Masuk ke Akun</CardTitle>
          <CardDescription>
            Masukkan kredensial Anda untuk mengakses dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </div>
  );
}
