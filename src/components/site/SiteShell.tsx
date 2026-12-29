import type { ReactNode } from "react";
import { CookieConsent } from "./CookieConsent";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { FloatingHelpMenu } from "./HelpMenu/Trigger";
import { NewsletterPromptModal } from "@/components/modal/NewsletterPromptModal";
import { useNewsletterPrompt } from "@/hooks/use-newsletter-prompt";
import { AnnouncementsHost } from "@/components/site/Announces/Host";
import { HolidayExperience } from "../Holidays/Experience";

export function SiteShell({ children }: { children: ReactNode }) {
  const { isOpen, close, handleRemindLater, handleNeverAgain } = useNewsletterPrompt();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      {/* <main className="flex-1 pt-16 md:pt-20">{children}</main> */}
      <main className="site-main flex-1">{children}</main>
      <Footer />

      <FloatingHelpMenu />
      <CookieConsent />
      <AnnouncementsHost />

      <NewsletterPromptModal
        isOpen={isOpen}
        onClose={close}
        onRemindLater={handleRemindLater}
        onNeverAgain={handleNeverAgain}
      />

      <HolidayExperience />
    </div>
  );
}