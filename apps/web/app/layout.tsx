import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./app.css";

export const metadata: Metadata = {
  title: "CERVIA · Área de socios",
  description: "Web y área de socios de la Asociación Cervexeira Viguesa.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
