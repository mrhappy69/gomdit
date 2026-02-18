import "./globals.css";

export const metadata = {
  title: "GoMDiT Bot",
  description: "Hi Vision Telegram Bot + Admin Dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
