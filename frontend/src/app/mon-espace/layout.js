import EnTete from "@/components/layout/EnTete";
import BandeauDemo from "@/components/layout/BandeauDemo";

export const metadata = { title: "Mon espace" };

export default function LayoutLocataire({ children }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <BandeauDemo />
      <EnTete />
      <main id="contenu" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
