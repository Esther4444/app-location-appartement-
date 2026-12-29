import Button from "@/components/ui/Button";
import Logo from "@/components/layout/Logo";

export default function PageIntrouvable() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo />
      <p className="font-display text-7xl font-semibold text-brand-800">404</p>
      <div>
        <h1 className="font-display text-2xl font-semibold">Page introuvable</h1>
        <p className="mt-2 text-encre/60">L&apos;adresse demandée n&apos;existe pas ou a été déplacée.</p>
      </div>
      <Button href="/">Retour à l&apos;accueil</Button>
    </main>
  );
}
