import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Archivo } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = {
  title: "TurfBooking: book a ground by the hour",
  description: "See which grounds are free, book an hour, pay online and play.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="flex min-h-screen flex-col">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="mt-16 border-t">
            <div className="wrap flex flex-wrap justify-between gap-2 py-8 text-sm text-muted">
              <p>TurfBooking. Football, cricket, badminton and basketball grounds by the hour.</p>
              <p>All times are Bangladesh time.</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
