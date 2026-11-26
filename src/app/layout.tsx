import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { siteResource } from "../core/resources/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: `${siteResource.tituloEvento} • ${siteResource.nomeCasal}`,
  description: siteResource.mensagemBoasVindas,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${playfair.variable}`}>
      <body className="bg-page text-ink font-sans antialiased">
        {children}
      </body>
    </html>
  );
}