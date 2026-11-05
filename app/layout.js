import "./globals.css";

export const metadata = {
  title: "Ainda tenho muito para viver",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
