import { Link } from "@tanstack/react-router";
import { SpcDeskLogo, ThemeToggle } from "@/components/site";

export function ChannelHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="container-x flex h-16 items-center justify-between md:h-20">
        <Link to="/" aria-label="Retour à l'accueil" className="flex items-center">
          <SpcDeskLogo className="h-11 w-auto md:h-12" />
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
