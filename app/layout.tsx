import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ModalProvider } from "@/providers/modal-provider";
import { ToastProvider } from "@/providers/toast-provider";
import { ThemeProvider, themeInitScript } from "@/providers/theme-provider";
import { LoaderProvider } from "@/contexts/loader-context";
import { BRAND_NAME } from "@/lib/brand";
import ClientLayout from "./client-layout";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  axes: ["opsz"],
  display: "swap",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND_NAME} admin`,
    template: `%s | ${BRAND_NAME}`,
  },
  description: "Run your store: products, orders and sales in one place.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0C0E10" },
    { media: "(prefers-color-scheme: light)", color: "#F2F3F0" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${bricolage.variable} ${hanken.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <ThemeProvider>
          <LoaderProvider>
            <ClientLayout>
              <ToastProvider />
              <ModalProvider />
              {children}
            </ClientLayout>
          </LoaderProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
