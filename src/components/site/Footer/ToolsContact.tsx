import { Link } from "@tanstack/react-router";
import { FOOTER_TOOLS_LINKS, FOOTER_CONTACTS_LINKS } from "@/data/site";

export function FooterToolsContact() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      {/* OUTILS */}
      <div>
        <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-accent">
          Outils
        </h4>
        <div className="mt-4 flex flex-col gap-1">
          {FOOTER_TOOLS_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.to}
                to={link.to}
                className="group inline-flex items-center gap-2.5 text-xs font-medium text-secondary-foreground/90 hover:text-accent transition-colors w-fit"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/10 text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                  <Icon size={13} />
                </span>
                <span className="group-hover:underline underline-offset-4">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* CONTACT */}
      <div>
        <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-accent">
          Contact
        </h4>
        <ul className="mt-4 space-y-3 text-xs">
          {FOOTER_CONTACTS_LINKS.map((link) => {
            const Icon = link.icon;
            const destination = "to" in link ? link.to : link.href;

            return (
              <li key={destination} className="flex items-start gap-2">
                <Icon size={16} className="mt-0.5 text-accent shrink-0" />
                {"to" in link ? (
                  <Link to={link.to} className="hover:text-accent transition-colors break-all">
                    {link.label}
                  </Link>
                ) : (
                  <a
                    href={link.href}
                    target={link.href.startsWith("http") ? "_blank" : undefined}
                    rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="hover:text-accent transition-colors break-all"
                  >
                    {link.label}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
