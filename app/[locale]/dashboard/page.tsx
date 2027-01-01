"use client";

// Simple logged-in screen (Jair, 1 Jan 2027): proves the session and shows
// the user id. Real operator dashboard comes in its own feature slice.
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/logo";
import { createClient } from "@/lib/supabase/client";
import { Link, useRouter } from "@/i18n/navigation";

type State =
  | { kind: "loading" }
  | { kind: "notConfigured" }
  | { kind: "signedOut" }
  | { kind: "signedIn"; user: User };

export default function DashboardPage() {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const router = useRouter();
  const [state, setState] = useState<State>(() =>
    createClient() ? { kind: "loading" } : { kind: "notConfigured" },
  );
  const [copied, setCopied] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setState(
        data.session?.user
          ? { kind: "signedIn", user: data.session.user }
          : { kind: "signedOut" },
      );
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!active) return;
        setState(
          session?.user
            ? { kind: "signedIn", user: session.user }
            : { kind: "signedOut" },
        );
      },
    );
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function copyUserId(id: string) {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function signOut() {
    const supabase = createClient();
    if (!supabase) return;
    setSigningOut(true);
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const shell = (children: React.ReactNode) => (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-6 py-10">
      <header className="tb-rise">
        <Link href="/" aria-label="transferbase">
          <Logo />
        </Link>
      </header>
      <div className="flex flex-1 flex-col justify-center py-12">{children}</div>
      <p className="text-center text-sm text-muted-foreground">
        powered by transferbase
      </p>
    </main>
  );

  if (state.kind === "loading") {
    return shell(
      <div aria-busy="true" className="flex flex-col gap-4">
        <div className="tb-skeleton h-10 w-56 rounded-2xl bg-pale-panel" />
        <Card className="flex flex-col gap-4 rounded-[28px] bg-white p-6">
          <div className="tb-skeleton h-5 w-32 rounded-lg bg-pale-panel" />
          <div className="tb-skeleton h-5 w-full rounded-lg bg-pale-panel" />
          <div className="tb-skeleton h-5 w-2/3 rounded-lg bg-pale-panel" />
        </Card>
        <span className="sr-only">{t("loading")}</span>
      </div>,
    );
  }

  if (state.kind === "notConfigured" || state.kind === "signedOut") {
    return shell(
      <div className="tb-rise flex flex-col items-start gap-5">
        <h1 className="text-4xl font-bold tracking-[-0.02em]">{t("signedOutTitle")}</h1>
        <p className="text-[17px] text-muted-foreground">
          {state.kind === "notConfigured" ? t("notConfigured") : t("signedOutCopy")}
        </p>
        <Link
          href="/login"
          className="tb-press inline-flex h-14 items-center rounded-[28px] bg-accent px-8 text-[17px] font-bold text-white hover:bg-accent/90"
        >
          {t("goToLogin")}
        </Link>
      </div>,
    );
  }

  const { user } = state;
  const provider =
    (user.app_metadata?.provider as string | undefined) ??
    user.identities?.[0]?.provider ??
    "email";
  const createdAt = user.created_at
    ? new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(user.created_at))
    : "N/D";

  const rows: Array<{ label: string; value: React.ReactNode }> = [
    {
      label: t("userId"),
      value: (
        <span className="flex flex-wrap items-center gap-3">
          <code className="rounded-lg bg-pale-panel px-2.5 py-1 font-mono text-[13px] break-all">
            {user.id}
          </code>
          <button
            type="button"
            onClick={() => copyUserId(user.id)}
            className="tb-press text-sm font-bold text-accent"
          >
            {copied ? t("copied") : t("copy")}
          </button>
        </span>
      ),
    },
    { label: t("email"), value: user.email ?? "N/D" },
    { label: t("provider"), value: provider },
    { label: t("createdAt"), value: createdAt },
  ];

  return shell(
    <div className="flex flex-col gap-6">
      <div className="tb-rise flex flex-col gap-2">
        <span className="w-fit rounded-full bg-[#E3F4EA] px-3 py-1 text-sm font-bold text-[#177245]">
          ✓ {t("badge")}
        </span>
        <h1 className="text-4xl font-bold tracking-[-0.02em]">{t("title")}</h1>
        <p className="text-[17px] text-muted-foreground">{t("subtitle")}</p>
      </div>
      <Card
        className="tb-rise flex flex-col gap-5 rounded-[28px] bg-white p-6"
        style={{ animationDelay: "90ms" }}
      >
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col gap-1">
            <span className="text-sm font-bold tracking-wide text-muted-foreground uppercase">
              {row.label}
            </span>
            <span className="text-[16px] font-medium">{row.value}</span>
          </div>
        ))}
      </Card>
      <Link
        href="/studio"
        className="tb-press tb-rise inline-flex h-14 items-center justify-center rounded-[28px] bg-ink px-8 text-[17px] font-bold text-white"
        style={{ animationDelay: "135ms" }}
      >
        {t("openStudio")}
      </Link>
      <Button
        type="button"
        variant="outline"
        onClick={signOut}
        disabled={signingOut}
        className="tb-press tb-rise h-14 rounded-[28px] bg-white text-[16px] font-bold"
        style={{ animationDelay: "180ms" }}
      >
        {signingOut ? t("signingOut") : t("signOut")}
      </Button>
    </div>,
  );
}
