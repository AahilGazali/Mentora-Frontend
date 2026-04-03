import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import { AuthCookieSync } from "../components/AuthCookieSync";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mentora",
  description: "Real-time 1-on-1 mentorship. Code together, grow together."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AuthCookieSync />
        {children}
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      </body>
    </html>
  );
}

