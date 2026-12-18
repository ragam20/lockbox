import { StatusPage } from "@/components/layouts/status-page";
import { Head } from "@/components/seo/head";

export const NotFoundRoute = () => (
  <>
    <Head title="404" description="Halaman tidak ditemukan" />
    <StatusPage
      title="Halaman tidak ditemukan"
      message="Halaman yang kamu cari tidak tersedia atau telah dipindahkan."
    />
  </>
);
