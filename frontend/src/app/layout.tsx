import type { Metadata } from "next";
import ThemeRegistry from "@/components/providers/ThemeRegistry";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sistema de Consulta CPF",
  description: "Sistema para consulta de CPF no CadÚnico",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <link href="https://fonts.googleapis.com/css?family=Roboto:400,700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <ThemeRegistry>
          {children}
        </ThemeRegistry>
      </body>
    </html>
  );
}
