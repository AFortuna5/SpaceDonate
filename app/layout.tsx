export const metadata = {
  title: "SpaceDonate",
  description: "Plataforma de doações para streamers",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <head><link rel="stylesheet" href="/space-theme.css" /><link rel="stylesheet" href="/scene-effects.css" /><link rel="icon" href="/favicon.svg" /></head>
      <body style={{ margin: 0, padding: 0 }}>
        {children}
      </body>
    </html>
  );
}
