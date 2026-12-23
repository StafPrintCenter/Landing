import { CreditCard, Smartphone } from "lucide-react";
import type { ResourcePaymentMethod, ResourcePaymentProvider } from "@/data/resources";

interface PaymentMethodSelectorProps {
  methods: ResourcePaymentMethod[];
  selectedProvider: ResourcePaymentProvider;
  onSelect: (provider: ResourcePaymentProvider) => void;
}

export function PaymentMethodSelector({
  methods,
  selectedProvider,
  onSelect,
}: PaymentMethodSelectorProps) {
  return (
    <fieldset className="mt-5">
      <legend className="mb-2 text-sm font-semibold text-secondary-foreground/80">
        Choisissez votre moyen de paiement
      </legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {methods.map((method) => {
          const isFeexpay = method.provider === "feexpay";
          const isSelected = selectedProvider === method.provider;
          return (
            <button
              key={method.provider}
              type="button"
              onClick={() => onSelect(method.provider)}
              aria-pressed={isSelected}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                isSelected
                  ? "border-accent bg-accent/10"
                  : "border-secondary-foreground/15 bg-background/5 hover:border-accent/50"
              }`}
            >
              {isFeexpay ? (
                <Smartphone size={18} className="shrink-0 text-accent" />
              ) : (
                <CreditCard size={18} className="shrink-0 text-accent" />
              )}
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{method.label}</span>
                <span className="block text-xs text-secondary-foreground/60">
                  {isFeexpay ? "Mobile Money" : "Paiement en ligne"}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
