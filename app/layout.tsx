import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Priyanshu Kumar Gupta — Portfolio",
  description:
    "Data Scientist · AI/ML Engineer · Full-Stack Developer. Pick a company, watch the portfolio transform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
