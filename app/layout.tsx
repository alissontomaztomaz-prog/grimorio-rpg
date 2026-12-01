import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Grimório — RPG Solo em Texto",
  description: "Um RPG solo textual com seis universos e um Mestre de IA.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
