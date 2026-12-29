"use client";

import { useEffect, useState } from "react";
import { authApi } from "@/services";

/** Utilisateur connecté (nom, rôle) lu depuis la session serveur. */
export function useSession() {
  const [utilisateur, setUtilisateur] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    let actif = true;
    authApi
      .session()
      .then((r) => actif && setUtilisateur(r.utilisateur))
      .catch(() => actif && setUtilisateur(null))
      .finally(() => actif && setChargement(false));
    return () => {
      actif = false;
    };
  }, []);

  return { utilisateur, chargement };
}
