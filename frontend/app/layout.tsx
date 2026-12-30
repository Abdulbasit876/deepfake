import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DocuScan — AI Deepfake & Content Verification",
  description: "Detect AI. Verify Reality. Advanced Deepfake & AI Content Detection for a Safer Digital World.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('deepscan_theme');if(t==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="antialiased min-h-screen flex flex-col bg-[#f4f5fd] text-slate-800"
      >
        {children}
      </body>
    </html>
  );
}

