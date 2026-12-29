import { CalendarCheck, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import Logo from "./Logo";
import { APP_NOM, BAILLEUR } from "@/lib/config";

// Toutes les coordonnées viennent de BAILLEUR (src/lib/config.js) : un seul endroit à mettre à jour.
const lienTel = `tel:${BAILLEUR.telephone.replace(/\s/g, "")}`;
const lienWhatsapp = `https://wa.me/${BAILLEUR.whatsapp}`;

const NAVIGATION = [
  ["/#appartements", "Nos appartements"],
  ["/#fonctionnement", "Comment réserver"],
  ["/#tarifs", "Tarifs et conditions"],
];

function TitreColonne({ children }) {
  return <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent-300">{children}</p>;
}

export default function PiedDePage() {
  return (
    <footer id="contact" className="non-imprimable mt-auto scroll-mt-20 bg-brand-950 text-white/75">
      {/* Bandeau d'appel : réserver ou nous joindre */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-2xl font-semibold text-white sm:text-3xl">
              Un séjour à Libreville ? <span className="italic text-accent-300">Parlons-en.</span>
            </p>
            <p className="mt-2 text-white/65">Nous répondons à vos questions sur les disponibilités, les tarifs et l&apos;arrivée.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/#appartements"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-accent-300 px-5 font-semibold text-brand-950 transition-colors hover:bg-accent-200"
            >
              <CalendarCheck className="size-4" aria-hidden /> Demander une réservation
            </Link>
            <a
              href={lienWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-xl px-5 font-semibold text-white ring-1 ring-inset ring-white/30 transition-colors hover:bg-white/10"
            >
              <MessageCircle className="size-4" aria-hidden /> WhatsApp
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr]">
        {/* Présentation */}
        <div>
          <Logo clair />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/65">
            Appartements meublés et équipés à Libreville, pour une nuit, une semaine ou un séjour prolongé.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10">
            <span className="whitespace-nowrap font-display text-lg font-semibold text-accent-300">50 000 FCFA</span>
            <span className="text-white/60">la nuit, linge et ménage inclus</span>
          </p>
        </div>

        {/* Navigation */}
        <nav aria-label="Liens du pied de page">
          <TitreColonne>Le site</TitreColonne>
          <ul className="mt-4 space-y-3 text-sm">
            {NAVIGATION.map(([href, libelle]) => (
              <li key={href}>
                <Link href={href} className="transition-colors hover:text-accent-200">{libelle}</Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Coordonnées */}
        <div>
          <TitreColonne>Nous contacter</TitreColonne>
          <ul className="mt-4 space-y-3.5 text-sm">
            <li>
              <a href={lienTel} className="group flex items-start gap-3 transition-colors hover:text-accent-200">
                <Phone className="mt-0.5 size-4 shrink-0 text-accent-300" aria-hidden />
                <span>
                  <span className="block font-medium text-white group-hover:text-accent-200">{BAILLEUR.telephone}</span>
                  Appel ou WhatsApp
                </span>
              </a>
            </li>
            <li>
              <a href={`mailto:${BAILLEUR.email}`} className="flex items-start gap-3 break-all transition-colors hover:text-accent-200">
                <Mail className="mt-0.5 size-4 shrink-0 text-accent-300" aria-hidden />
                {BAILLEUR.email}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-accent-300" aria-hidden />
              {BAILLEUR.adresse}
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-accent-300" aria-hidden />
              {BAILLEUR.horaires}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-white/45 sm:flex-row sm:px-6">
          <p>© {APP_NOM} — Tous droits réservés</p>
          <p>Libreville, Gabon · Tarifs en francs CFA (FCFA)</p>
        </div>
      </div>
    </footer>
  );
}
