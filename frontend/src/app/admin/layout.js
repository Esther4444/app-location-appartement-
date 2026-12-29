import CadreAdmin from "@/components/layout/CadreAdmin";

export const metadata = { title: { default: "Espace propriétaire", template: "%s · Les Résidences B&B" } };

export default function LayoutAdmin({ children }) {
  return <CadreAdmin>{children}</CadreAdmin>;
}
