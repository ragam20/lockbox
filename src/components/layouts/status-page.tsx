import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "../ui/button";
import { AuthPage } from "./auth-layout";

export function StatusPage({ title, message }: {
  title: string;
  message: string;
}) {
  const navigate = useNavigate();

  return (
    <AuthPage>
      <section className="grid justify-items-center gap-4 rounded-lg border bg-card px-5 py-8 text-center">
        <h1 className="type-heading-1">{title}</h1>
        <p className="text-muted-foreground">{message}</p>
        <Button onClick={() => navigate(-1)} className="mt-2">
          <ArrowLeft /> Kembali
        </Button>
      </section>
    </AuthPage>
  );
}
