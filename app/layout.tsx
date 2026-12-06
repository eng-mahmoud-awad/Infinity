import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Space_Grotesk } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-en",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Infinity Studio | تصوير ومواقع معارض الأثاث",
  description:
    "إنفينيتي ستوديو (Infinity Studio) — وكالة متخصصة في التصوير الفوتوغرافي السينمائي، فيديوهات الريلز، الهويات البصرية، وتصميم مواقع الكتالوج الإلكترونية لمعارض الأثاث الفاخرة.",
  keywords: [
    "تصوير معارض أثاث",
    "تصميم مواقع معارض أثاث",
    "إنفينيتي ستوديو",
    "Infinity Studio",
    "كتالوج أثاث إلكتروني",
    "ريلز أثاث",
    "هوية بصرية لمعارض الأثاث",
  ],
  openGraph: {
    title: "Infinity Studio | بنحول معرضك لبراند بيبيع",
    description:
      "تصوير سينمائي ومواقع كتالوج تفاعلية فائقة السرعة لمعارض الأثاث الفاخرة.",
    locale: "ar_EG",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${ibmPlexArabic.variable} ${spaceGrotesk.variable} scroll-smooth`}
    >
      <body className="min-h-screen flex flex-col bg-[#0A0A0A] text-white antialiased selection:bg-[#00E6A5] selection:text-[#0A0A0A]">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3600,
            style: {
              background: "#141414",
              color: "#FFFFFF",
              border: "1px solid #242424",
              borderRadius: "6px",
              fontSize: "14px",
              fontWeight: 500,
            },
            success: {
              iconTheme: {
                primary: "#00E6A5",
                secondary: "#0A0A0A",
              },
            },
            error: {
              iconTheme: {
                primary: "#EF4444",
                secondary: "#FFFFFF",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
