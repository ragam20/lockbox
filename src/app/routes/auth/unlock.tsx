import { AuthPage } from "@/components/layouts/auth-layout";
import { Head } from "@/components/seo/head";
import { UnlockForm } from "@/features/auth/components/unlock-form";

export const UnlockRoute = () => {
  return <AuthPage>
    <Head title="Buka brangkas" description="" />
    <UnlockForm />
  </AuthPage>;
};
