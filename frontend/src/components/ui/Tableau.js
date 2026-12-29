/**
 * Tableau responsive : tableau classique sur tablette/ordinateur,
 * liste de cartes sur téléphone.
 *
 * colonnes : [{ cle, titre, rendu(ligne), classe, mobile: "titre" | "detail" | "masque", alignDroite }]
 * bascule : largeur d'écran à partir de laquelle on passe des cartes au tableau
 *           ("md" par défaut ; "xl" pour les tableaux trop larges pour une tablette).
 */
const BASCULES = {
  md: { tableau: "md:block", cartes: "md:hidden" },
  lg: { tableau: "lg:block", cartes: "lg:hidden" },
  xl: { tableau: "xl:block", cartes: "xl:hidden" },
};

export default function Tableau({ colonnes, lignes, cle = "id", actions, surLigne, vide, bascule = "md" }) {
  const { tableau: classeTableau, cartes: classeCartes } = BASCULES[bascule] || BASCULES.md;
  if (!lignes.length) return vide || null;

  const titreMobile = colonnes.find((c) => c.mobile === "titre") || colonnes[0];
  const detailsMobile = colonnes.filter((c) => c !== titreMobile && c.mobile !== "masque");
  const valeur = (c, l) => (c.rendu ? c.rendu(l) : l[c.cle]);

  return (
    <>
      {/* Tableau classique (grands écrans) */}
      <div className={`relative hidden overflow-x-auto ${classeTableau}`}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-sable-200 text-xs font-semibold uppercase tracking-wide text-encre/50">
              {colonnes.map((c) => (
                <th key={c.cle} scope="col" className={`px-5 py-3 font-semibold ${c.alignDroite ? "text-right" : ""} ${c.classe || ""}`}>
                  {c.titre}
                </th>
              ))}
              {actions && (
                <th scope="col" className="px-5 py-3 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-sable-200/80">
            {lignes.map((l) => (
              <tr
                key={l[cle]}
                onClick={surLigne ? () => surLigne(l) : undefined}
                className={`transition-colors hover:bg-sable-50 ${surLigne ? "cursor-pointer" : ""}`}
              >
                {colonnes.map((c) => (
                  <td key={c.cle} className={`px-5 py-3.5 align-middle ${c.alignDroite ? "text-right tabular-nums" : ""} ${c.classe || ""}`}>
                    {valeur(c, l)}
                  </td>
                ))}
                {actions && (
                  <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1">{actions(l)}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cartes (téléphone, et tablette pour les tableaux larges) */}
      <ul className={`divide-y divide-sable-200 ${classeCartes}`}>
        {lignes.map((l) => (
          <li key={l[cle]} className="px-4 py-4">
            <div
              onClick={surLigne ? () => surLigne(l) : undefined}
              className={surLigne ? "cursor-pointer" : undefined}
            >
              <div className="mb-2">{valeur(titreMobile, l)}</div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm md:grid-cols-4">
                {detailsMobile.map((c) => (
                  <div key={c.cle} className="min-w-0">
                    <dt className="text-xs text-encre/50">{c.titre}</dt>
                    <dd className="mt-0.5 break-words">{valeur(c, l)}</dd>
                  </div>
                ))}
              </dl>
            </div>
            {actions && <div className="mt-3 flex flex-wrap gap-2">{actions(l)}</div>}
          </li>
        ))}
      </ul>
    </>
  );
}
