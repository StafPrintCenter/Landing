import { useEffect, useState } from "react";
import * as Switch from "@radix-ui/react-switch";
import { Cookie, X } from "lucide-react";
import { BaseModal } from "@/components/modal/BaseModal";

export type CookiePreferences = {
  googleAnalytics: boolean;
  microsoftClarity: boolean;
  googleAdsense: boolean;
  metaPixel: boolean;
};

interface CookiePreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: CookiePreferences;
  onSave: (preferences: CookiePreferences) => void;
  storageError: boolean;
}

function PreferenceToggle({
  id,
  label,
  description,
  checked,
  disabled = false,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-b-0">
      <div className="min-w-0">
        <p id={`${id}-label`} className="font-medium text-foreground">
          {label}
        </p>
        <p id={`${id}-description`} className="mt-1 text-sm text-foreground/65">
          {description}
        </p>
      </div>
      <Switch.Root
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-description`}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed cursor-pointer ${disabled
          ? "bg-muted opacity-60"
          : checked
            ? "bg-primary"
            : "bg-muted-foreground/45"
          }`}
      >
        <Switch.Thumb
          className={`pointer-events-none absolute left-0.5 top-0.5 block size-5 rounded-full border border-border bg-background shadow-sm transition-transform ${checked ? "translate-x-5" : "translate-x-0"
            }`}
        />
      </Switch.Root>
    </div>
  );
}

export function CookiePreferencesModal({
  isOpen,
  onClose,
  preferences,
  onSave,
  storageError,
}: CookiePreferencesModalProps) {
  const [draft, setDraft] = useState(preferences);

  useEffect(() => {
    if (isOpen) setDraft(preferences);
  }, [isOpen, preferences]);

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      variant="center"
      maxWidthClassName="max-w-xl"
      panelClassName="flex max-h-[90dvh] flex-col overflow-hidden"
    >
      <header className="flex items-start gap-3 p-5 pb-3 sm:p-6 sm:pb-3">
        <Cookie aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Personnaliser les cookies
          </h2>
          <p className="mt-1 text-sm text-foreground/70">
            Choisissez les services que vous autorisez. Vous pourrez modifier ces choix à tout moment.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer les préférences cookies"
          className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
        >
          <X size={18} />
        </button>
      </header>

      <div className="min-h-0 overflow-y-auto px-5 sm:px-6">
        <PreferenceToggle
          id="essential-cookies"
          label="Cookies strictement nécessaires"
          description="Toujours actifs, ils sont indispensables au fonctionnement du site."
          checked
          disabled
        />
        <PreferenceToggle
          id="google-analytics"
          label="Google Analytics"
          description="Mesure d'audience du site."
          checked={draft.googleAnalytics}
          onChange={(checked) =>
            setDraft((current) => ({ ...current, googleAnalytics: checked }))
          }
        />
        <PreferenceToggle
          id="microsoft-clarity"
          label="Microsoft Clarity"
          description="Analyse des interactions et de l'expérience sur les pages."
          checked={draft.microsoftClarity}
          onChange={(checked) =>
            setDraft((current) => ({ ...current, microsoftClarity: checked }))
          }
        />
        <PreferenceToggle
          id="google-adsense"
          label="Google AdSense"
          description="Diffusion et mesure des annonces."
          checked={draft.googleAdsense}
          onChange={(checked) =>
            setDraft((current) => ({ ...current, googleAdsense: checked }))
          }
        />
        <PreferenceToggle
          id="meta-pixel"
          label="Meta Pixel"
          description="Mesure des publicités Facebook et Instagram."
          checked={draft.metaPixel}
          onChange={(checked) => setDraft((current) => ({ ...current, metaPixel: checked }))}
        />
      </div>

      <footer className="border-t border-border bg-card p-4 sm:px-6">
        {storageError && (
          <p role="alert" className="mb-3 text-sm text-destructive">
            Impossible d'enregistrer votre choix. Vérifiez les paramètres de stockage de votre
            navigateur puis réessayez.
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground/80 transition hover:bg-muted"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-md transition hover:opacity-90"
          >
            Enregistrer mes choix
          </button>
        </div>
      </footer>
    </BaseModal>
  );
}
