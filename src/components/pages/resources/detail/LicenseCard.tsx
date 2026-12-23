import { ShieldCheck } from "lucide-react";

export function LicenseCard({ license }: { license: string }) {
  return (
    <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6">
      <div className="flex items-center ">
        <ShieldCheck className="text-primary" size={24} />
        <h2 className="pl-2 font-display text-xl font-bold">Licence simple</h2>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{license}</p>
    </div>
  );
}
