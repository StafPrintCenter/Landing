import type { ReactNode } from "react";
import { ChannelFooter } from "./ChannelFooter";
import { ChannelHeader } from "./ChannelHeader";

export function ChannelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <ChannelHeader />
      <main className="flex-1">{children}</main>
      <ChannelFooter />
    </div>
  );
}
