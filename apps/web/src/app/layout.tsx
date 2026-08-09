import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "نَفَس | عيادة تغذية متكاملة — Nafas Nutrition Clinic",
  description: "خطة غذائية مصممة لجسمك، هدفك، وحياتك اليومية. تقييم شامل، قياسات دقيقة، وخطة تغذية شخصية مع متابعة منتظمة.",
  keywords: ["تغذية", "عيادة", "حمية", "خسارة وزن", "تغذية رياضية", "نفس", "nafas", "nutrition clinic"],
  openGraph: {
    title: "نَفَس | عيادة تغذية متكاملة",
    description: "غذاؤك.. أسلوب حياة",
    locale: "ar_DZ",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        {children}
      </body>
    </html>
  );
}
