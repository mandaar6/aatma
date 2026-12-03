import "./globals.css";

export const metadata = {
  title: "AATMA | Architecture Threat Modeling",
  description: "Review software architecture with data-flow diagrams, threat models, and mitigation suggestions.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
