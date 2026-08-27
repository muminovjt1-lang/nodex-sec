import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nodex Sec | Cyber Hub",
  description: "Personal Cybersecurity Portfolio and Tools",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz">
      <body className="bg-[#03060d] text-gray-100 font-mono min-h-screen flex flex-col selection:bg-emerald-500 selection:text-black">
        {/* Barcha sahifalar uchun ota konteyner - ortiqcha header/footer olib tashlandi, faqat children qoldi */}
        <main className="flex-grow w-full">
          {children}
        </main>
      </body>
    </html>
  );
}