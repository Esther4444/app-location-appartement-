import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "Les Résidences B&B — Appartements meublés à Libreville",
    template: "%s · Les Résidences B&B",
  },
  description:
    "Appartements meublés à louer : disponibilités, tarifs et réservation. Espace propriétaire et espace locataire.",
};

export const viewport = {
  themeColor: "#0b5d10",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${jakarta.variable} ${fraunces.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
