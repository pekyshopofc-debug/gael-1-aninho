import type { Metadata, Viewport } from "next";
import { Rye, Pacifico, Nunito } from "next/font/google";
import "./globals.css";

const slab = Rye({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-slab",
  display: "swap",
});

const script = Pacifico({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-script",
  display: "swap",
});

const body = Nunito({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aniversário do Gael | Confirme sua presença",
  description:
    "Convite especial para o aniversário de 1 aninho do Gael Alexandre da Silva Oliveira.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Gael 1º Aninho",
  },
  openGraph: {
    title: "Aniversário do Gael | Confirme sua presença",
    description:
      "Prepare-se para decolar em uma festa inesquecível! Confirme sua presença no 1º aninho do Gael — tema Aviador. 12 de setembro, às 19h.",
    type: "website",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary",
    title: "Aniversário do Gael | Confirme sua presença",
    description:
      "Convite especial para o aniversário de 1 aninho do Gael Alexandre da Silva Oliveira.",
  },
};

export const viewport: Viewport = {
  themeColor: "#2f8ee0",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className="scroll-smooth">
      <body
        className={`${slab.variable} ${script.variable} ${body.variable} font-body text-cream-100 antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
