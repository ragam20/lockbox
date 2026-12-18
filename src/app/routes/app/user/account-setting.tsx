import { ContentLayout } from "@/components/layouts/content-layout";
import { Head } from "@/components/seo/head";
import { Profile } from "@/features/user/components/get-profile";

export const AccountSettingRoute = () => {
  return (
    <ContentLayout>
      <Head title="Akun" description="pengaturan akun" />
      <div className="mx-auto w-full max-w-screen-2xl p-4 md:p-6">
        <h1 className="type-heading-1 mb-6">Pengaturan akun</h1>
        <section className="max-w-xl rounded-lg border bg-card p-4 md:p-6">
          <Profile />
        </section>
      </div>
    </ContentLayout>
  );
};
