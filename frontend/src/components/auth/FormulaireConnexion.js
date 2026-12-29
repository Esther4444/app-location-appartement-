"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Info, LockKeyhole, Mail, MailCheck } from "lucide-react";
import Button from "@/components/ui/Button";
import { Input, ResumeErreurs } from "@/components/ui/Champ";
import { useToast } from "@/components/ui/Toast";
import { useFormulaire } from "@/hooks/useFormulaire";
import { regles } from "@/lib/validation";
import { authApi } from "@/services";
import { ACCUEIL_PAR_ROLE, MODE_DEMO } from "@/lib/config";

function Connexion({ onOublie }) {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [voir, setVoir] = useState(false);
  const f = useFormulaire(
    { identifiant: "", motDePasse: "" },
    {
      identifiant: [regles.requis("Saisissez votre identifiant (adresse e-mail)."), regles.email()],
      motDePasse: [regles.requis("Saisissez votre mot de passe.")],
    }
  );

  const connecter = f.soumettre(async ({ identifiant, motDePasse }) => {
    const { utilisateur } = await authApi.connexion(identifiant, motDePasse);
    toast.succes(`Bonjour ${utilisateur.nom.split(" ")[0]} !`, "Connexion réussie");
    const suivant = params.get("suivant");
    const accueil = ACCUEIL_PAR_ROLE[utilisateur.role] || "/";
    router.replace(suivant && suivant.startsWith(accueil) ? suivant : accueil);
    router.refresh();
  });

  const remplir = (identifiant) => f.setValeurs({ identifiant, motDePasse: "demo1234" });

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Connexion</h1>
      <p className="mt-2 text-encre/60">Accédez à votre espace propriétaire ou locataire.</p>

      {params.get("expire") && (
        <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
          Votre session a expiré. Merci de vous reconnecter.
        </p>
      )}

      <form onSubmit={connecter} noValidate className="mt-8 space-y-5">
        <ResumeErreurs message={f.erreurGlobale} />
        <Input
          label="Identifiant"
          type="email"
          autoComplete="username"
          placeholder="nom@exemple.fr"
          prefixe={<Mail className="size-4" />}
          requis
          {...f.champ("identifiant")}
        />
        <div>
          <Input
            label="Mot de passe"
            type={voir ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            prefixe={<LockKeyhole className="size-4" />}
            requis
            suffixe={
              <button
                type="button"
                onClick={() => setVoir((v) => !v)}
                className="rounded-lg p-2 text-encre/50 hover:bg-sable-100 hover:text-encre"
                aria-label={voir ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {voir ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            }
            {...f.champ("motDePasse")}
          />
          <div className="mt-2 text-right">
            <button type="button" onClick={onOublie} className="text-sm font-semibold text-brand-700 hover:text-brand-900 hover:underline">
              Mot de passe oublié ?
            </button>
          </div>
        </div>
        <Button type="submit" taille="lg" className="w-full" chargement={f.envoi}>
          {f.envoi ? "Connexion en cours…" : "Se connecter"}
        </Button>
      </form>

      {MODE_DEMO && (
        <div className="mt-8 rounded-2xl bg-brand-50 p-4 text-sm ring-1 ring-brand-100">
          <p className="flex items-center gap-2 font-semibold text-brand-900">
            <Info className="size-4" aria-hidden /> Comptes de démonstration
          </p>
          <p className="mt-1 text-brand-900/70">Mot de passe : <code className="font-semibold">demo1234</code></p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button taille="sm" variante="secondaire" onClick={() => remplir("proprietaire@demo.fr")}>Propriétaire</Button>
            <Button taille="sm" variante="secondaire" onClick={() => remplir("locataire@demo.fr")}>Locataire</Button>
          </div>
        </div>
      )}
    </>
  );
}

function MotDePasseOublie({ onRetour }) {
  const [envoye, setEnvoye] = useState("");
  const f = useFormulaire({ email: "" }, { email: [regles.requis("Saisissez votre adresse e-mail."), regles.email()] });

  const envoyer = f.soumettre(async ({ email }) => {
    const r = await authApi.motDePasseOublie(email);
    setEnvoye(r.message);
  });

  return (
    <>
      <button onClick={onRetour} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-encre/60 hover:text-encre">
        <ArrowLeft className="size-4" /> Retour à la connexion
      </button>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Mot de passe oublié</h1>
      {envoye ? (
        <div role="status" className="mt-8 rounded-2xl bg-emerald-50 p-5 ring-1 ring-emerald-200">
          <MailCheck className="size-6 text-emerald-600" aria-hidden />
          <p className="mt-3 font-semibold text-emerald-900">Demande envoyée</p>
          <p className="mt-1 text-sm text-emerald-900/75">{envoye}</p>
        </div>
      ) : (
        <>
          <p className="mt-2 text-encre/60">Indiquez l&apos;adresse e-mail de votre compte. Nous vous enverrons un lien de réinitialisation.</p>
          <form onSubmit={envoyer} noValidate className="mt-8 space-y-5">
            <ResumeErreurs message={f.erreurGlobale} />
            <Input label="Adresse e-mail" type="email" autoComplete="email" prefixe={<Mail className="size-4" />} requis {...f.champ("email")} />
            <Button type="submit" taille="lg" className="w-full" chargement={f.envoi}>
              {f.envoi ? "Envoi en cours…" : "Recevoir le lien"}
            </Button>
          </form>
        </>
      )}
    </>
  );
}

export default function FormulaireConnexion() {
  const [mode, setMode] = useState("connexion");
  return mode === "connexion" ? (
    <Connexion onOublie={() => setMode("oublie")} />
  ) : (
    <MotDePasseOublie onRetour={() => setMode("connexion")} />
  );
}
