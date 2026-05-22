import "./globals.css";

export const metadata = {
  title: "GlobiAI",
  description: "GlobiAI travel assistant dashboard",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
