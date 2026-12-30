import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "./components/ThemeProvider";
import { siteConfig } from "../site.config";
import { LangProvider } from "./components/LangProvider";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.link),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.title}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  alternates: {
    types: {
      "application/rss+xml": `${siteConfig.link}/feed`,
    },
  },
};

const gaMeasurementId = /^G-[A-Z0-9]+$/.test(siteConfig.gaMeasurementId)
  ? siteConfig.gaMeasurementId
  : "";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="scroll-smooth" suppressHydrationWarning>
      {gaMeasurementId ? (
        <head>
          {/* Google tag (gtag.js) */}
          <script
            async
            src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
          />
          <script
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaMeasurementId}');`,
            }}
          />
        </head>
      ) : null}
      <body className="relative min-h-screen bg-bl-bg text-bl-fg antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <LangProvider>{children}</LangProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
