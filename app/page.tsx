import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  ExternalLink,
  HandCoins,
  Mail,
  MessageCircle,
  PiggyBank,
  ShieldCheck,
  Users,
} from "lucide-react";

import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { photoUrl } from "@/lib/storage";
import { SITE } from "@/lib/site";
import { LOAN_TERMS, REQUEST_TERMS, SHARE_MAX, SHARE_MIN, type TermDays } from "@/lib/loan";
import { FEE_AMOUNTS } from "@/lib/fees";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

export const instant = false;

export const metadata: Metadata = {
  title: `${SITE.name} · Mikwo kredi`,
  description: SITE.about,
};

const fmt = (n: number) => n.toLocaleString("fr-HT");

const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default async function HomePage() {
  const [session, team, membersCount] = await Promise.all([
    getSession(),
    db.teamMember.findMany({
      where: { visible: true },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    }),
    db.user.count({ where: { role: "MEMBER", status: "ACTIVE" } }),
  ]);

  const appHref = session ? (session.role === "ADMIN" ? "/admin" : "/group") : "/login";
  const appLabel = session ? "Ale nan kont mwen" : "Konekte";

  const terms = REQUEST_TERMS.map((d) => ({ days: d, ...LOAN_TERMS[d as TermDays] }));

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <Image
              src="/logo_tss.jpg"
              alt={`Logo ${SITE.name}`}
              width={36}
              height={36}
              priority
              className="size-9 rounded-full object-cover ring-1 ring-border"
            />
            <span className="inline">{SITE.name}</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#team" className="hover:text-foreground">Team nan</a>
            <a href="#mikwokredi" className="hover:text-foreground">Mikwo kredi</a>
            <a href="#antre" className="hover:text-foreground">Kijan pou antre</a>
          </nav>

          <Button asChild size="sm">
            <Link href={appHref}>{appLabel}</Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-neutral-950 via-neutral-900 to-red-700 text-white">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 left-10 h-44 w-44 rounded-full bg-white/5" />

        <div className="relative mx-auto max-w-6xl space-y-6 px-4 py-16 sm:py-24">
          <div className="flex size-28 items-center justify-center overflow-hidden rounded-full bg-white shadow-xl shadow-primary/40 ring-1 ring-white/10 sm:size-36">
            <Image
              src="/logo_tss.jpg"
              alt={`Logo ${SITE.name}`}
              width={144}
              height={144}
              priority
              className="size-full object-contain p-1"
            />
          </div>

          <Badge variant="secondary" className="gap-1.5">
            <PiggyBank className="size-3.5" />
            Gwoupman mikwo kredi
          </Badge>

          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">{SITE.name}</h1>

          {SITE.slogan && <p className="text-xl text-white/80 sm:text-2xl">{SITE.slogan}</p>}

          <p className="max-w-2xl text-base text-white/70 sm:text-lg">{SITE.about}</p>

          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" variant="secondary" className="gap-2">
              <a href="#antre">
                Kijan pou antre <ArrowRight className="size-4" />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Link href={appHref}>{appLabel}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Chif piblik (kantite sèlman) */}
      <section className="mx-auto -mt-8 max-w-6xl px-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Card className="shadow-md">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Manm mikwo kredi</p>
              <p className="text-3xl font-bold tabular-nums">{membersCount}</p>
            </CardContent>
          </Card>
          <Card className="shadow-md">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Manm team nan</p>
              <p className="text-3xl font-bold tabular-nums">{team.length}</p>
            </CardContent>
          </Card>
          <Card className="col-span-2 shadow-md sm:col-span-1">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Dekesman</p>
              <p className="text-3xl font-bold">Chak ane</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="mx-auto max-w-6xl scroll-mt-20 space-y-8 px-4 py-16">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <Users className="size-5" />
            <span className="text-sm font-semibold uppercase tracking-wide">Team nan</span>
          </div>
          <h2 className="text-3xl font-bold tracking-tight">Moun ki dèyè {SITE.name}</h2>
          <p className="max-w-2xl text-muted-foreground">
            Ti kras nan team nan gen yon kont mikwo kredi tou, men sa pa obligatwa. Nenpòt moun ka manm mikwo kredi a
            san l pa nan team nan.
          </p>
        </div>

        {team.length === 0 ? (
          <p className="text-sm text-muted-foreground">Team nan ap parèt isit la byento.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((m) => (
              <Card key={m.id} className="shadow-sm">
                <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
                  <Avatar className="size-24">
                    <AvatarImage src={photoUrl(m.photoPath) ?? undefined} alt={m.name} className="object-cover" />
                    <AvatarFallback className="bg-primary/10 text-xl font-semibold text-primary">
                      {initialsOf(m.name)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="space-y-1">
                    <p className="text-lg font-semibold">{m.name}</p>
                    <p className="text-sm font-medium text-primary">{m.role}</p>
                  </div>

                  {m.isMicroMember && (
                    <Badge variant="secondary" className="gap-1">
                      <HandCoins className="size-3" />
                      Manm mikwo kredi
                    </Badge>
                  )}

                  {m.bio && <p className="text-sm text-muted-foreground">{m.bio}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Mikwo kredi */}
      <section id="mikwokredi" className="scroll-mt-20 bg-muted/40 py-16">
        <div className="mx-auto max-w-6xl space-y-8 px-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary">
              <HandCoins className="size-5" />
              <span className="text-sm font-semibold uppercase tracking-wide">Mikwo kredi</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight">Kijan sa mache</h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card className="shadow-sm">
              <CardContent className="space-y-2 p-6">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <PiggyBank className="size-5" />
                </div>
                <h3 className="font-semibold">Aksyon chak lendi</h3>
                <p className="text-sm text-muted-foreground">
                  Chak manm bay yon aksyon chak lendi, ant {fmt(SHARE_MIN)} ak {fmt(SHARE_MAX)} HTG. Aksyon yo
                  bloke jiska dekesman an, epi se yo ki detèmine kantite ou ka prete.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardContent className="space-y-3 p-6">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <HandCoins className="size-5" />
                </div>
                <h3 className="font-semibold">Pre ak enterè</h3>
                <p className="text-sm text-muted-foreground">
                  Ou ka prete jiska 2 fwa kantite aksyon ou, pou youn nan dire sa yo:
                </p>
                <ul className="space-y-1.5 text-sm">
                  {terms.map((t) => (
                    <li key={t.days} className="flex items-center justify-between rounded-lg border bg-background px-3 py-2">
                      <span>{t.label}</span>
                      <Badge variant="secondary">{t.rate}% enterè</Badge>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardContent className="space-y-2 p-6">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <CalendarClock className="size-5" />
                </div>
                <h3 className="font-semibold">Dekesman chak ane</h3>
                <p className="text-sm text-muted-foreground">
                  Sik la dire 1 ane. Nan dekesman an, chak manm resevwa aksyon li, depo inisyal li, ak pati li nan
                  enterè yo.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Kijan pou antre */}
      <section id="antre" className="mx-auto max-w-6xl scroll-mt-20 space-y-8 px-4 py-16">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck className="size-5" />
            <span className="text-sm font-semibold uppercase tracking-wide">Antre nan gwoupman an</span>
          </div>
          <h2 className="text-3xl font-bold tracking-tight">Kijan pou w vin manm</h2>
        </div>

        <ol className="grid gap-4 md:grid-cols-4">
          {[
            { t: "Kontakte nou", d: "Pale ak yon moun nan team nan oswa vin nan yon reyinyon." },
            { t: "Peye frè kane a", d: `Kane a koute ${fmt(FEE_AMOUNTS.MEMBERSHIP)} HTG, epi ou fè yon depo inisyal.` },
            { t: "Resevwa kont ou", d: "Administratè a ba w yon kòd manm (TSS-0001...) ak yon PIN." },
            { t: "Konekte", d: "Swiv aksyon ou, balans ou ak demann pre ou sou sit la." },
          ].map((s, i) => (
            <li key={s.t}>
              <Card className="h-full shadow-sm">
                <CardContent className="space-y-2 p-5">
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <p className="font-semibold">{s.t}</p>
                  <p className="text-sm text-muted-foreground">{s.d}</p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>

        {(SITE.whatsapp || SITE.facebook || SITE.email || SITE.meeting) && (
          <Card className="shadow-sm">
            <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="font-semibold">Pale ak nou</p>
                {SITE.meeting && (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarClock className="size-4" />
                    {SITE.meeting}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {SITE.whatsapp && (
                  <Button asChild variant="outline" className="gap-2">
                    <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="size-4" />
                      WhatsApp
                    </a>
                  </Button>
                )}
                {SITE.facebook && (
                  <Button asChild variant="outline" className="gap-2">
                    <a href={SITE.facebook} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="size-4" />
                      Facebook
                    </a>
                  </Button>
                )}
                {SITE.email && (
                  <Button asChild variant="outline" className="gap-2">
                    <a href={`mailto:${SITE.email}`}>
                      <Mail className="size-4" />
                      Imèl
                    </a>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row">
          <div className="flex items-center gap-2">
            <Image
              src="/logo_tss.jpg"
              alt=""
              width={24}
              height={24}
              className="size-6 rounded-full object-cover"
            />
            <p>© {SITE.name}</p>
          </div>
          <Link href={appHref} className="hover:text-foreground">
            {appLabel}
          </Link>
        </div>
      </footer>
    </div>
  );
}