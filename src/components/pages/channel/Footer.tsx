import { SITE } from "@/data/site";

export function ChannelFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="container-x flex flex-col items-center justify-between gap-1 py-6 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
        <p>
          © {new Date().getFullYear()} {SITE.name}
        </p>
        <p>Studio créatif · {SITE.city}</p>
      </div>
    </footer>
  );
}
