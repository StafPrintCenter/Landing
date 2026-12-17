import { useState, type FormEvent } from "react";
import { SiteShell } from "@/components/site/SiteShell";
import type { APIContactRequest } from "@/data/contact";
import { trackContactRequest } from "@/stores/useContactStore";
import { LookupHeader } from "./LookupHeader";
import { LookupForm, type LookupState } from "./LookupForm";
import { LookupResult } from "./LookupResult";

export function LookupPage() {
  const [email, setEmail] = useState("");
  const [ticketNumber, setTicketNumber] = useState("");
  const [state, setState] = useState<LookupState>("idle");
  const [result, setResult] = useState<APIContactRequest | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !ticketNumber.trim()) return;

    setState("loading");
    try {
      const found = await trackContactRequest({
        email: email.trim(),
        ticketNumber: ticketNumber.trim(),
      });
      if (found) {
        setResult(found);
        setState("found");
      } else {
        setResult(null);
        setState("not-found");
      }
    } catch {
      setResult(null);
      setState("error");
    }
  };

  const handleNewSearch = () => {
    setResult(null);
    setState("idle");
    setEmail("");
    setTicketNumber("");
  };

  return (
    <SiteShell>
      <section className="container-x py-16">
        <LookupHeader />

        {state !== "found" && (
          <LookupForm
            email={email}
            ticketNumber={ticketNumber}
            state={state}
            onEmailChange={setEmail}
            onTicketNumberChange={setTicketNumber}
            onSubmit={handleSubmit}
          />
        )}

        {state === "found" && result && (
          <LookupResult result={result} onNewSearch={handleNewSearch} />
        )}
      </section>
    </SiteShell>
  );
}
