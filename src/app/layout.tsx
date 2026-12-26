import type { Metadata } from "next";
import { Be_Vietnam_Pro, Nunito } from "next/font/google";
import { KidVoiceProvider } from "@/contexts/KidVoiceContext";
import "./globals.css";

const nunito = Nunito({
  subsets: ["vietnamese", "latin"],
  weight: ["500", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-nunito",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-be-vietnam-pro",
});

export const metadata: Metadata = {
  title: "Bạn Đồng Hành Nhí AI – Khu Vườn Tinh Tú",
  description:
    "Ứng dụng hỗ trợ sàng lọc sơ bộ định hướng Rối loạn Phổ Tự kỷ (ASD) và giáo dục kỹ năng xã hội – cảm xúc dành cho trẻ em Việt Nam từ 5 đến 10 tuổi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${nunito.variable} ${beVietnamPro.variable}`}>
      <body className="min-h-screen bg-parent-bg text-slate-ink antialiased">
        <KidVoiceProvider>{children}</KidVoiceProvider>
      </body>
    </html>
  );
}
