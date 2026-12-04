import { ContentLayout } from "@/components/layouts/content-layout";
import { Head } from "@/components/seo/head";
import { VaultWorkspace } from "@/features/vault/components/vault-workspace";

export function VaultRoute() {
  return (
    <ContentLayout>
      <Head title="Brankas" description="Brankas" />
      <VaultWorkspace />
    </ContentLayout>
  );
}
