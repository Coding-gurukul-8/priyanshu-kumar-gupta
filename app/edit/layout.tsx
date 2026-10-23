import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolio Editor",
  robots: { index: false, follow: false },
};

export default function EditLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", background: "#0d0d14", color: "#e2e8f0", fontFamily: "Inter, sans-serif" }}>
      {children}
    </div>
  );
}
