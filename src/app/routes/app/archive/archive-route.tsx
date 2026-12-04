import { ContentLayout } from "@/components/layouts/content-layout";
import { Head } from "@/components/seo/head";
import { VaultWorkspace } from "@/features/vault/components/vault-workspace";

export function ArchiveRoute() {
  return (
    <ContentLayout>
      <Head title="Arsip" description="Arsip" />
      <VaultWorkspace archived />
    </ContentLayout>
  );
}
