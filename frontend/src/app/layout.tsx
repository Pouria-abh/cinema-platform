import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "سینما پلاس | رزرو آنلاین بلیط سینما",
  description: "سامانه مدرن مشاهده فیلم‌های در حال اکران، انتخاب صندلی و خرید آنلاین بلیط",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" data-theme="ocean" data-mode="dark" className={vazirmatn.variable}>
      <body className="min-h-screen bg-app font-sans text-ink antialiased">
        <ThemeProvider>
          <AuthProvider>
            <Navbar />
            <main className="mx-auto min-h-[75vh] max-w-7xl px-4 py-8 sm:px-6">
              {children}
            </main>
            <Footer />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
