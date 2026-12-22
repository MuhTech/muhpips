import { Fragment, type ReactNode } from "react";
import {
  ArrowRight,
  BookOpenCheck,
  Bot,
  Check,
  CircleCheck,
  Clock3,
  CloudOff,
  Code2,
  Construction,
  Cpu,
  KeyRound,
  ListChecks,
  LockKeyhole,
  MonitorOff,
  Pause,
  Percent,
  Play,
  Plug,
  ShieldCheck,
  ShieldX,
  Terminal,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLang } from "@/lib/i18n";

function SectionHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold md:text-3xl">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
        {description}
      </p>
    </div>
  );
}

function FlowStep({
  number,
  icon: Icon,
  title,
  children,
}: {
  number: string;
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <article className="relative h-full rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="font-mono text-xs text-muted-foreground">{number}</span>
      </div>
      <h3 className="mt-5 font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</p>
    </article>
  );
}

export function BotDashboard() {
  const { t } = useLang();
  const releaseNote = t("Available after EA/API release", "Inapatikana baada ya EA/API kutolewa");

  const statuses = [
    {
      title: t("MT5 terminal", "Terminal ya MT5"),
      value: t("Not connected", "Haijaunganishwa"),
      detail: t("No terminal detected", "Hakuna terminal iliyogunduliwa"),
      icon: MonitorOff,
      tone: "muted",
    },
    {
      title: t("Bridge API", "API ya daraja"),
      value: t("Not deployed", "Hajawekwa mtandaoni"),
      detail: t("No service is running", "Hakuna huduma inayofanya kazi"),
      icon: CloudOff,
      tone: "muted",
    },
    {
      title: t("Expert Advisor", "Expert Advisor"),
      value: t("Build pending", "Ujenzi unasubiri"),
      detail: t("Source and compile not released", "Chanzo na ukusanyaji havijatolewa"),
      icon: Code2,
      tone: "muted",
    },
    {
      title: t("Trading mode", "Hali ya biashara"),
      value: t("Demo-only", "Demo tu"),
      detail: t("Real accounts stay blocked", "Akaunti halisi zinabaki zimefungwa"),
      icon: ShieldCheck,
      tone: "accent",
    },
    {
      title: t("Live trading", "Biashara halisi"),
      value: t("Disabled", "Imezimwa"),
      detail: t("Blocked throughout this release", "Imefungwa katika toleo hili lote"),
      icon: ShieldX,
      tone: "destructive",
    },
  ];

  const flow = [
    {
      title: t("MT5 desktop terminal", "Terminal ya MT5 ya kompyuta"),
      description: t(
        "Will run on your Windows desktop or VPS. No terminal is connected now.",
        "Itafanya kazi kwenye kompyuta yako ya Windows au VPS. Hakuna terminal iliyounganishwa sasa.",
      ),
      icon: Terminal,
    },
    {
      title: t("MUHPIPS EA", "EA ya MUHPIPS"),
      description: t(
        "The future Expert Advisor will validate every candidate signal locally.",
        "Expert Advisor ya baadaye itathibitisha kila ishara inayopendekezwa ndani ya terminal.",
      ),
      icon: Bot,
    },
    {
      title: t("Secure API", "API salama"),
      description: t(
        "The planned FastAPI bridge will authenticate and relay bridge traffic.",
        "Daraja la FastAPI lililopangwa litathibitisha na kupitisha mawasiliano ya daraja.",
      ),
      icon: LockKeyhole,
    },
    {
      title: t("Python quant engine", "Injini ya Python ya kiasi"),
      description: t(
        "The research service will produce candidate signals, never orders.",
        "Huduma ya utafiti itatoa ishara zinazopendekezwa, si amri za biashara.",
      ),
      icon: Cpu,
    },
  ];

  const checklist = [
    {
      title: t("Verified design contract", "Mkataba wa muundo uliothibitishwa"),
      detail: t(
        "Signal schema and safety boundaries are documented.",
        "Muundo wa ishara na mipaka ya usalama vimeandikwa.",
      ),
      complete: true,
    },
    {
      title: t("API service", "Huduma ya API"),
      detail: t(
        "FastAPI bridge implementation and deployment are pending.",
        "Ujenzi na uwekaji mtandaoni wa daraja la FastAPI vinasubiri.",
      ),
      complete: false,
    },
    {
      title: t("EA source and compile", "Chanzo na ukusanyaji wa EA"),
      detail: t(
        "The verified V5.1 source must be integrated, compiled and tested.",
        "Chanzo cha V5.1 kilichothibitishwa lazima kiunganishwe, kikusanywe na kujaribiwa.",
      ),
      complete: false,
    },
    {
      title: t("Demo connection test", "Jaribio la muunganisho wa demo"),
      detail: t(
        "No end-to-end demo connection has been tested.",
        "Hakuna muunganisho wa demo wa mwanzo hadi mwisho uliojaribiwa.",
      ),
      complete: false,
    },
    {
      title: t("Broker compatibility", "Utangamano na broker"),
      detail: t(
        "Symbol specifications and execution behaviour remain unverified.",
        "Vipimo vya alama na tabia ya utekelezaji bado havijathibitishwa.",
      ),
      complete: false,
    },
  ];

  const markets = [
    { name: "XAUUSD / " + t("Metals", "Metali"), detail: "Gold · XAUUSD" },
    { name: "Forex", detail: "EURUSD · GBPUSD · USDJPY" },
    { name: "BTCUSD / Crypto", detail: "Bitcoin · BTCUSD" },
    { name: t("Indices", "Fahirisi"), detail: "US500 · NAS100 · US30" },
    {
      name: t("Stocks", "Hisa"),
      detail: t("Broker-dependent symbols", "Alama zinazotegemea broker"),
    },
  ];

  const safeguards = [
    {
      title: t("No broker password needed", "Nenosiri la broker halihitajiki"),
      detail: t(
        "This website does not need your broker password. Never paste MT5 credentials here.",
        "Tovuti hii haitahitaji nenosiri lako la broker. Usiwahi kuweka taarifa za kuingia za MT5 hapa.",
      ),
      icon: KeyRound,
    },
    {
      title: t("EA is the only execution authority", "EA ndiyo pekee inayotekeleza amri"),
      detail: t(
        "Only the MT5 Expert Advisor may submit an order after its own local checks.",
        "Ni Expert Advisor ya MT5 pekee inayoweza kutuma amri baada ya ukaguzi wake wa ndani.",
      ),
      icon: Bot,
    },
    {
      title: t("Independent risk checks", "Ukaguzi huru wa hatari"),
      detail: t(
        "Every candidate signal must be independently validated by the EA before any order.",
        "Kila ishara inayopendekezwa lazima ithibitishwe na EA kabla ya amri yoyote.",
      ),
      icon: ListChecks,
    },
    {
      title: t("0.5% maximum design policy", "Sera ya muundo ya kiwango cha juu cha 0.5%"),
      detail: t(
        "The design caps risk at 0.5% of equity per trade; the EA must reject any excess risk.",
        "Muundo unaweka kikomo cha hatari cha 0.5% ya mtaji kwa biashara; EA lazima ikatae hatari inayozidi.",
      ),
      icon: Percent,
    },
    {
      title: t("Real-account execution blocked", "Utekelezaji kwa akaunti halisi umefungwa"),
      detail: t(
        "The real-account lock remains in place. This dashboard cannot unlock live trading.",
        "Kufungwa kwa akaunti halisi kunaendelea. Dashibodi hii haiwezi kufungua biashara halisi.",
      ),
      icon: LockKeyhole,
    },
    {
      title: t("No hidden automation", "Hakuna otomatiki iliyofichwa"),
      detail: t(
        "There is no running strategy, order execution, account data or trading history on this page.",
        "Hakuna mkakati unaofanya kazi, utekelezaji wa amri, data ya akaunti au historia ya biashara kwenye ukurasa huu.",
      ),
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] grid-bg opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
        <section
          aria-labelledby="bot-title"
          className="grid items-center gap-8 lg:grid-cols-[1.35fr_0.65fr]"
        >
          <div>
            <Badge
              variant="outline"
              className="gap-2 rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
              {t("Pre-release · Read only", "Kabla ya kutolewa · Kusoma tu")}
            </Badge>
            <h1 id="bot-title" className="mt-6 text-4xl font-extrabold leading-tight md:text-6xl">
              MUHPIPS <span className="text-gold">{t("Trading Bot", "Bot ya Trading")}</span>
            </h1>
            <p className="mt-3 font-mono text-sm text-primary md:text-base">
              {t("Hybrid MT5 Architecture", "Miundo Mseto ya MT5")}
            </p>
            <p className="mt-5 max-w-2xl leading-relaxed text-muted-foreground md:text-lg">
              {t(
                "A transparent view of the planned MT5 integration, its release checklist and the safety controls that come first.",
                "Mwonekano wazi wa uunganishaji wa MT5 unaopangwa, orodha ya kutolewa kwake na hatua za usalama zinazotangulia.",
              )}
            </p>
          </div>
          <Card className="relative overflow-hidden rounded-2xl shadow-none">
            <div className="absolute inset-y-0 left-0 w-1 bg-gold" aria-hidden="true" />
            <CardHeader>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Construction className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <CardTitle className="text-base">
                    {t("Release status", "Hali ya kutolewa")}
                  </CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("Foundation phase", "Awamu ya msingi")}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between gap-4 border-t pt-4 text-sm">
                <span className="text-muted-foreground">{t("Execution", "Utekelezaji")}</span>
                <span className="inline-flex items-center gap-2 font-semibold text-destructive">
                  <ShieldX className="h-4 w-4" aria-hidden="true" />
                  {t("Disabled", "Imezimwa")}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between gap-4 border-t pt-4 text-sm">
                <span className="text-muted-foreground">{t("Environment", "Mazingira")}</span>
                <span className="font-mono font-semibold text-accent">
                  {t("DEMO ONLY", "DEMO TU")}
                </span>
              </div>
            </CardContent>
          </Card>
        </section>

        <div
          role="status"
          className="mt-10 grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl border border-primary/35 bg-primary/10 p-5"
        >
          <Construction className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-semibold">
              {t("Integration in development", "Uunganishaji unaendelea")}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {t(
                "No MT5 account, bridge service or Expert Advisor is connected. Live trading is disabled in this release, and no control on this page can enable it.",
                "Hakuna akaunti ya MT5, huduma ya daraja au Expert Advisor iliyounganishwa. Biashara halisi imezimwa katika toleo hili, na hakuna kifanyacho kwenye ukurasa huu kinachoweza kuwasha.",
              )}
            </p>
          </div>
        </div>

        <section aria-labelledby="status-title" className="mt-14">
          <div id="status-title">
            <SectionHeading
              title={t("System status", "Hali ya mfumo")}
              description={t(
                "Current implementation state — not live telemetry.",
                "Hali ya sasa ya utekelezaji — si data ya moja kwa moja.",
              )}
            />
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {statuses.map((status) => {
              const Icon = status.icon;
              return (
                <Card key={status.title} className="rounded-2xl shadow-none">
                  <CardHeader className="p-5 pb-3">
                    <div
                      className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${status.tone === "accent" ? "bg-accent text-accent-foreground" : status.tone === "destructive" ? "bg-destructive/10 text-destructive" : "bg-secondary text-muted-foreground"}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <p className="text-xs text-muted-foreground">{status.title}</p>
                    <CardTitle className="pt-1 text-base leading-snug">{status.value}</CardTitle>
                  </CardHeader>
                  <CardContent className="p-5 pt-0 text-xs leading-relaxed text-muted-foreground">
                    {status.detail}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="flow-title" className="mt-16">
          <div id="flow-title">
            <SectionHeading
              title={t("How the connection will work", "Jinsi muunganisho utakavyofanya kazi")}
              description={t(
                "Four separate parts, with risk validation kept inside the MT5 terminal.",
                "Sehemu nne tofauti, ukaguzi wa hatari ukibaki ndani ya terminal ya MT5.",
              )}
            />
          </div>
          <div className="mt-6 grid gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-center">
            {flow.map((step, index) => (
              <Fragment key={step.title}>
                <FlowStep number={`0${index + 1}`} icon={step.icon} title={step.title}>
                  {step.description}
                </FlowStep>
                {index < flow.length - 1 && (
                  <ArrowRight
                    className="mx-auto h-5 w-5 rotate-90 text-primary lg:rotate-0"
                    aria-hidden="true"
                  />
                )}
              </Fragment>
            ))}
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {t(
              "Candidate signals travel back through the secure API to the EA. The quant engine never decides position size or sends an order.",
              "Ishara zinazopendekezwa hurudi kupitia API salama hadi kwa EA. Injini ya kiasi haamui ukubwa wa nafasi wala kutuma amri.",
            )}
          </p>
        </section>

        <div className="mt-16 grid gap-8 lg:grid-cols-2">
          <section aria-labelledby="checklist-title">
            <div id="checklist-title">
              <SectionHeading
                title={t("Setup checklist", "Orodha ya maandalizi")}
                description={t(
                  "Only the design contract is complete. Everything else is still pending.",
                  "Ni mkataba wa muundo pekee umekamilika. Mengine yote bado yanasubiri.",
                )}
              />
            </div>
            <div className="mt-6 divide-y rounded-2xl border bg-card">
              {checklist.map((item) => (
                <div key={item.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 p-4">
                  {item.complete ? (
                    <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-bull" aria-hidden="true" />
                  ) : (
                    <Clock3
                      className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold">{item.title}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${item.complete ? "bg-accent text-accent-foreground" : "bg-secondary text-muted-foreground"}`}
                      >
                        {item.complete ? t("Complete", "Imekamilika") : t("Pending", "Inasubiri")}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="markets-title">
            <div id="markets-title">
              <SectionHeading
                title={t("Planned market families", "Familia za masoko zilizopangwa")}
                description={t(
                  "Design coverage only. Broker compatibility is unverified for every family.",
                  "Muundo unaolengwa tu. Utangamano na broker haujathibitishwa kwa familia yoyote.",
                )}
              />
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {markets.map((market) => (
                <article key={market.name} className="rounded-2xl border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-mono text-sm font-semibold">{market.name}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">{market.detail}</p>
                    </div>
                    <Clock3 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  </div>
                  <p className="mt-4 border-t pt-3 text-xs leading-relaxed text-muted-foreground">
                    {t(
                      "Compatibility unverified · Demo testing pending",
                      "Utangamano haujathibitishwa · Jaribio la demo linasubiri",
                    )}
                  </p>
                </article>
              ))}
              <div className="flex items-center gap-3 rounded-2xl border border-dashed p-4 text-sm text-muted-foreground sm:col-span-2">
                <ShieldX className="h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
                {t(
                  "No market is available or connected yet.",
                  "Hakuna soko lililopo au lililounganishwa bado.",
                )}
              </div>
            </div>
          </section>
        </div>

        <section
          aria-labelledby="safety-title"
          className="mt-16 rounded-3xl border bg-card/60 p-6 md:p-8"
        >
          <div id="safety-title">
            <SectionHeading
              title={t("Safety before automation", "Usalama kabla ya otomatiki")}
              description={t(
                "These are non-negotiable design boundaries, not optional settings.",
                "Hii ni mipaka ya muundo isiyojadiliwa, si chaguo za kubadilisha.",
              )}
            />
          </div>
          <div className="mt-7 grid gap-x-8 gap-y-6 md:grid-cols-2">
            {safeguards.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="controls-title" className="mt-16">
          <div id="controls-title">
            <SectionHeading
              title={t("Bot controls", "Vitufe vya bot")}
              description={t(
                "Controls remain disabled until the EA and API are released and verified on demo.",
                "Vitufe vitabaki vimezimwa hadi EA na API zitakapotolewa na kuthibitishwa kwenye demo.",
              )}
            />
          </div>
          <div className="mt-6 rounded-2xl border bg-card p-5 md:p-6">
            <p
              id="bot-controls-availability"
              className="mb-5 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground"
            >
              <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
              {releaseNote}
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <Button
                size="lg"
                disabled
                aria-describedby="bot-controls-availability"
                className="w-full"
              >
                <Plug aria-hidden="true" />
                {t("Connect MT5", "Unganisha MT5")}
              </Button>
              <Button
                size="lg"
                disabled
                aria-describedby="bot-controls-availability"
                className="w-full"
              >
                <Play aria-hidden="true" />
                {t("Start bot", "Anza bot")}
              </Button>
              <Button
                size="lg"
                variant="outline"
                disabled
                aria-describedby="bot-controls-availability"
                className="w-full"
              >
                <Pause aria-hidden="true" />
                {t("Pause entries", "Sitisha maingizo")}
              </Button>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              {t(
                "No pairing form is available yet. These buttons cannot connect an account, start automation or place a trade.",
                "Hakuna fomu ya kuunganisha bado. Vitufe hivi haviwezi kuunganisha akaunti, kuanzisha otomatiki au kuweka biashara.",
              )}
            </p>
          </div>
        </section>

        <section
          id="installation"
          aria-labelledby="installation-title"
          className="mt-10 scroll-mt-24 rounded-2xl border border-dashed bg-secondary/30 p-6 md:p-8"
        >
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
              <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h2 id="installation-title" className="text-xl font-bold">
                  {t("Installation instructions", "Maelekezo ya usakinishaji")}
                </h2>
                <Badge variant="secondary">{t("Guide pending", "Mwongozo unasubiri")}</Badge>
              </div>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                {t(
                  "Step-by-step installation instructions will be added here after the EA build, API release and demo connection checks. No download or pairing instructions are available yet.",
                  "Maelekezo ya usakinishaji hatua kwa hatua yataongezwa hapa baada ya ujenzi wa EA, kutolewa kwa API na ukaguzi wa muunganisho wa demo. Hakuna maelekezo ya kupakua au kuunganisha yaliyopo bado.",
                )}
              </p>
            </div>
          </div>
        </section>

        <p className="mt-8 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-bull" aria-hidden="true" />
          {t(
            "This page reports implementation status only. It does not show account balances, quotes, performance figures or trading records.",
            "Ukurasa huu unaripoti hali ya utekelezaji tu. Hauonyeshi salio la akaunti, bei, matokeo ya utendaji au rekodi za biashara.",
          )}
        </p>
      </div>
    </div>
  );
}
