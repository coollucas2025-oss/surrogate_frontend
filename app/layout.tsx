import Providers from "@/app/providers";
import AuthenticatedLayout from "@/components/layout/authenticated-layout";
import ClientLayoutWrapper from "@/components/layout/client-layout-wrapper";
import { Metadata } from "next";
import "@/app/globals.css";
import ScrollToTop from "@/components/ScrollToTop";

export const metadata: Metadata = {
  title: "FindSurrogate - Find Your Perfect Surrogate",
  description: "Connect with surrogates, parents, and agencies. Find your perfect match for surrogacy.",
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <ScrollToTop />
          <ClientLayoutWrapper>
            <AuthenticatedLayout>{children}</AuthenticatedLayout>
          </ClientLayoutWrapper>
        </Providers>
      </body>
    </html>
  );
}
