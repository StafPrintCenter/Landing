import { HelpMenuHeader } from "./Header";
import { IntelligenceSection } from "./Intelligence";
import { LinkCheckerSection } from "./LinkChecker";
import { ReportSection } from "./Report";
import { ToolsSection } from "./Tools";
import { WhatsAppSection } from "./WhatsApp";

interface HelpMenuContentProps {
  onClose: () => void;
  onOpenReport: () => void;
}

export function HelpMenuContent({ onClose, onOpenReport }: HelpMenuContentProps) {
  return (
    <div className="mb-3 w-80 rounded-2xl border border-border bg-card p-4 shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
      <HelpMenuHeader onClose={onClose} />

      <div className="mt-4 space-y-4">
        <IntelligenceSection />
        <WhatsAppSection />
        <LinkCheckerSection />
        <ReportSection onOpenReport={onOpenReport} />
        <ToolsSection />
      </div>
    </div>
  );
}