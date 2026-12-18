import { useRouteError, isRouteErrorResponse } from "react-router";
import { StatusPage } from "@/components/layouts/status-page";
import { Head } from "@/components/seo/head";
import { NotFoundRoute } from "./not-found";

export const ErrorBoundaryRoute = () => {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundRoute />;
  }

  return (
    <>
      <Head title="Error" description="Terjadi kesalahan" />
      <StatusPage
        title="Terjadi kesalahan"
        message="Halaman tidak bisa dibuka. Kembali dan coba lagi."
      />
    </>
  );
};
