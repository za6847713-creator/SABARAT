import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const cairo = Cairo({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "سبرت | صناعة المحتوى والتسويق الرقمي",
  description: "سبرت - وكالة متخصصة في صناعة المحتوى وإدارة السوشيال ميديا والتسويق الرقمي لتحقيق نمو حقيقي لعلامتك التجارية",
  keywords: ["سبرت", "صناعة محتوى", "تسويق رقمي", "سوشيال ميديا", "إعلانات ممولة", "تصميم مواقع", "تسويق مؤثرين"],
  authors: [{ name: "Spert" }],
  icons: {
    icon: "/favicon.svg",
  },
  verification: {
    google: "w44048OMyFyiqpyeT40FrZ5kU86t2UTUlmTkSU-RE4E",
  },
  openGraph: {
    title: "سبرت | صناعة المحتوى والتسويق الرقمي",
    description: "نصنع المحتوى الذي يصنع الفرق",
    siteName: "سبرت",
    type: "website",
    locale: "ar_SA",
  },
};

export const viewport = {
  themeColor: "#0066ff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className={`${cairo.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
