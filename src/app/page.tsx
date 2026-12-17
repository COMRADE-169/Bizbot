import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpenText,
  Check,
  Code2,
  Languages,
  ScanSearch,
  ShieldCheck,
} from "lucide-react";

import { SiteHeader } from "@/components/landing/site-header";
import { PromptBox } from "@/components/landing/prompt-box";
import { Faq } from "@/components/landing/faq";
import { PixelBot } from "@/components/landing/pixel-bot";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: BookOpenText,
    title: "Train on your content",
    description:
      "Crawl your website, upload PDFs, or sync your docs. BizBot learns your products, policies and tone of voice.",
  },
  {
    icon: ScanSearch,
    title: "Semantic answers",
    description:
      "Smart retrieval finds the right passage even when customers phrase the question in their own words.",
  },
  {
    icon: Code2,
    title: "One-line embed",
    description:
      "Paste a script tag on any site or drop in the React component. The widget inherits your brand out of the box.",
  },
  {
    icon: Languages,
    title: "30+ languages",
    description:
      "Reply in the language your customer wrote in — no extra setup and no duplicate knowledge bases.",
  },
  {
    icon: BarChart3,
    title: "Conversation insights",
    description:
      "See what people ask, where the bot gets stuck, and which pages are missing from your knowledge base.",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    description:
      "Your content lives in Firestore behind per-user security rules. It is never used to train shared models.",
  },
];

const plans = [
  {
    name: "Starter",
    price: "$0",
    cadence: "forever",
    blurb: "Kick the tires and build your first bot.",
    cta: "Start free",
    popular: false,
    features: [
      "1 chatbot",
      "100 messages / month",
      "50 pages of content",
      "Embeddable widget",
      "Community support",
    ],
  },
  {
    name: "Growth",
    price: "$29",
    cadence: "/ month",
    blurb: "For growing teams handling real customer volume.",
    cta: "Get Growth",
    popular: true,
    features: [
      "3 chatbots",
      "5,000 messages / month",
      "1,000 pages of content",
      "Remove BizBot branding",
      "Conversation analytics",
      "Email support",
    ],
  },
  {
    name: "Scale",
    price: "$99",
    cadence: "/ month",
    blurb: "High-volume support with room to customise.",
    cta: "Talk to sales",
    popular: false,
    features: [
      "Unlimited chatbots",
      "50,000 messages / month",
      "Unlimited content",
      "Custom domain & SSO",
      "Priority support with SLA",
      "White-label embeds",
    ],
  },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.25em] text-[#8ef0c8]">
      <span className="size-2 bg-[#8ef0c8]" />
      {children}
      <span className="size-2 bg-[#8ef0c8]" />
    </p>
  );
}

export default function Home() {
  return (
    <div id="top" className="relative min-h-screen overflow-x-clip bg-[#070510] text-[#f4f1ff]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <Image
          src="/landscape.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="pixelated object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#070510]/30" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070510]/85 via-[#070510]/20 to-[#070510]/90" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(7,5,16,0.55),transparent_68%)]" />
        <div className="scanlines absolute inset-0 opacity-40" />
      </div>

      <div className="relative z-10">
        <SiteHeader />

        <main>
          <section className="relative flex min-h-[calc(100svh-4rem)] items-center justify-center px-5 pb-20 pt-16 sm:px-8 sm:pb-28">
            <div className="mx-auto w-full max-w-3xl text-center">
              <div className="animate-rise">
                <span className="inline-flex items-center gap-2 border-2 border-[#ffd166]/30 bg-[#0b0818]/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#ffd166]">
                  <span className="size-1.5 animate-blink bg-[#ffd166]" />
                  AI chatbots for real businesses
                </span>
              </div>

              <h1 className="animate-rise mt-6 text-balance font-pixel-display text-[34px] font-bold leading-[1.05] tracking-tight text-white text-pixel-shadow sm:text-6xl lg:text-7xl">
                Build a chatbot that{" "}
                <span className="text-[#ffd166]">actually knows</span> your
                business
              </h1>

              <p className="animate-rise mx-auto mt-6 max-w-2xl text-pretty text-base leading-relaxed text-[#e3ddf3] text-pixel-shadow-sm sm:text-lg">
                Train BizBot on your website, docs and FAQs — then let it answer
                customers in your voice, around the clock. Embed it anywhere with
                one line of code.
              </p>

              <div className="animate-rise-slow mx-auto mt-10 max-w-3xl">
                <PromptBox />
              </div>

              <ul className="animate-rise-slow mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#d9d2ec] text-pixel-shadow-sm">
                {["Free plan", "No credit card", "2-minute setup"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="size-3.5 text-[#8ef0c8]" strokeWidth={3} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section
            id="features"
            className="relative scroll-mt-20 border-y border-white/10 bg-[#080614]/80 backdrop-blur-[2px]"
          >
            <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
              <div className="mx-auto max-w-2xl text-center">
                <Eyebrow>Features</Eyebrow>
                <h2 className="mt-4 text-balance font-pixel-display text-4xl font-bold leading-tight text-white text-pixel-shadow sm:text-5xl">
                  Everything you need to go live
                </h2>
                <p className="mt-4 text-pretty text-base leading-relaxed text-[#c9c1e2]">
                  From raw content to a helpful assistant in an afternoon — no
                  ML team, no vector-database homework.
                </p>
              </div>

              <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {features.map(({ icon: Icon, title, description }, index) => (
                  <article
                    key={title}
                    className="group relative border-2 border-white/12 bg-[#0d0a1e]/85 p-6 pixel-shadow transition-all duration-150 hover:-translate-y-1 hover:border-[#ffd166]/50"
                  >
                    <span className="absolute right-3 top-3 font-mono text-[10px] tracking-widest text-white/25">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="flex size-12 items-center justify-center border-2 border-[#ffd166]/30 bg-[#ffd166]/10 text-[#ffd166] pixel-shadow-sm">
                      <Icon className="size-6" strokeWidth={2} />
                    </div>
                    <h3 className="mt-5 font-pixel-display text-2xl font-semibold leading-snug text-white">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#c9c1e2]">
                      {description}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section
            id="pricing"
            className="relative scroll-mt-20 bg-[#070510]/84 backdrop-blur-[3px]"
          >
            <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
              <div className="mx-auto max-w-2xl text-center">
                <Eyebrow>Pricing</Eyebrow>
                <h2 className="mt-4 text-balance font-pixel-display text-4xl font-bold leading-tight text-white text-pixel-shadow sm:text-5xl">
                  Simple plans, no surprises
                </h2>
                <p className="mt-4 text-pretty text-base leading-relaxed text-[#c9c1e2]">
                  Start free, upgrade when your bot starts earning its keep.
                  Every plan includes unlimited seats.
                </p>
              </div>

              <div className="mt-16 grid items-stretch gap-6 lg:grid-cols-3">
                {plans.map((plan) => (
                  <div
                    key={plan.name}
                    className={cn(
                      "relative flex flex-col border-2 p-6 pixel-shadow sm:p-7",
                      plan.popular
                        ? "border-[#ffd166] bg-gradient-to-b from-[#1c1433]/95 to-[#0d0a1e]/95 lg:-mt-4 lg:pb-10"
                        : "border-white/12 bg-[#0d0a1e]/85"
                    )}
                  >
                    {plan.popular && (
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap border-2 border-[#0b0818] bg-[#ffd166] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#120d26]">
                        Most popular
                      </span>
                    )}

                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-pixel text-[11px] uppercase tracking-[0.08em] text-[#ffd166]">
                        {plan.name}
                      </h3>
                      {plan.popular && (
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#8ef0c8]">
                          Best value
                        </span>
                      )}
                    </div>

                    <div className="mt-5 flex items-end gap-2">
                      <span className="font-pixel-display text-6xl font-bold leading-none text-white">
                        {plan.price}
                      </span>
                      <span className="pb-1.5 font-mono text-xs uppercase tracking-wide text-[#a89fc6]">
                        {plan.cadence}
                      </span>
                    </div>

                    <p className="mt-3 min-h-10 text-sm leading-relaxed text-[#c9c1e2]">
                      {plan.blurb}
                    </p>

                    <a
                      href="#get-started"
                      className={cn(
                        "mt-6 inline-flex h-11 items-center justify-center gap-2 border-2 px-5 text-sm font-bold transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none",
                        plan.popular
                          ? "border-[#0b0818] bg-[#ffd166] text-[#120d26] pixel-shadow-sm"
                          : "border-white/25 bg-white/5 text-white hover:border-[#ffd166]/60 hover:text-[#ffd166]"
                      )}
                    >
                      {plan.cta}
                      <ArrowRight className="size-4" strokeWidth={2.5} />
                    </a>

                    <div className="my-6 border-t-2 border-dashed border-white/10" />

                    <ul className="space-y-3 text-sm text-[#d8d2e9]">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <Check
                            className="mt-0.5 size-4 shrink-0 text-[#8ef0c8]"
                            strokeWidth={3}
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <p className="mt-10 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[#a89fc6]">
                Prices in USD · Cancel anytime · 14-day money-back guarantee
              </p>
            </div>
          </section>

          <section
            id="faq"
            className="relative scroll-mt-20 border-y border-white/10 bg-[#080614]/80 backdrop-blur-[2px]"
          >
            <div className="mx-auto max-w-3xl px-5 py-20 sm:px-8 sm:py-28">
              <div className="mx-auto max-w-2xl text-center">
                <Eyebrow>FAQ</Eyebrow>
                <h2 className="mt-4 text-balance font-pixel-display text-4xl font-bold leading-tight text-white text-pixel-shadow sm:text-5xl">
                  Questions, answered
                </h2>
                <p className="mt-4 text-pretty text-base leading-relaxed text-[#c9c1e2]">
                  The short version: it is your content, your data, your brand.
                </p>
              </div>

              <div className="mt-12">
                <Faq />
              </div>

              <div className="mt-10 flex flex-col items-center justify-center gap-3 border-2 border-dashed border-white/15 bg-[#0d0a1e]/60 px-6 py-6 text-center sm:flex-row sm:text-left">
                <PixelBot className="size-9 shrink-0" />
                <p className="text-sm text-[#d8d2e9]">
                  Still curious?{" "}
                  <a
                    href="mailto:hello@bizbot.app"
                    className="font-semibold text-[#ffd166] underline decoration-[#ffd166]/40 underline-offset-4 hover:decoration-[#ffd166]"
                  >
                    Email us
                  </a>{" "}
                  and a human will reply within one working day.
                </p>
              </div>
            </div>
          </section>

          <section className="relative bg-[#070510]/86 px-5 py-20 backdrop-blur-[3px] sm:px-8 sm:py-24">
            <div className="mx-auto max-w-3xl border-2 border-[#ffd166]/30 bg-[#0d0a1e]/90 p-8 text-center pixel-shadow-glow sm:p-12">
              <div className="flex justify-center gap-1.5">
                {["#ffd166", "#ff8a65", "#8ef0c8", "#7b6bd8"].map((color) => (
                  <span
                    key={color}
                    className="size-2.5"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <h2 className="mt-5 text-balance font-pixel-display text-3xl font-bold leading-tight text-white sm:text-5xl">
                Your next support hire is a bot
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-pretty text-sm leading-relaxed text-[#c9c1e2] sm:text-base">
                Describe the bot you want, connect your content, and ship it to
                your site today. It takes about as long as brewing a coffee.
              </p>
              <a
                href="#get-started"
                className="mt-7 inline-flex h-12 items-center justify-center gap-2 border-2 border-[#0b0818] bg-[#ffd166] px-6 text-sm font-bold text-[#120d26] pixel-shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
              >
                Build my bot
                <ArrowUpRight className="size-4" strokeWidth={2.5} />
              </a>
            </div>
          </section>
        </main>

        <footer className="relative border-t border-white/10 bg-[#05040c]">
          <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              <div className="lg:col-span-2">
                <a href="#top" className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center border-2 border-white/15 bg-[#0d0a1e]">
                    <PixelBot className="size-6" />
                  </span>
                  <span className="font-pixel text-[14px] text-white">
                    BizBot
                  </span>
                </a>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#b3aacb]">
                  AI chatbots trained on your own content, embedded on your own
                  website. Built for small teams who care about good answers.
                </p>
                <div className="mt-5 flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-wider text-[#8ef0c8]">
                  <span className="border border-white/15 px-2 py-1">Next.js</span>
                  <span className="border border-white/15 px-2 py-1">Firebase</span>
                  <span className="border border-white/15 px-2 py-1">Firestore</span>
                </div>
              </div>

              <div>
                <h3 className="font-pixel text-[10px] uppercase tracking-[0.12em] text-[#ffd166]">
                  Product
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#b3aacb]">
                  <li><a href="#features" className="hover:text-white">Features</a></li>
                  <li><a href="#pricing" className="hover:text-white">Pricing</a></li>
                  <li><a href="#faq" className="hover:text-white">FAQ</a></li>
                  <li><a href="#get-started" className="hover:text-white">Get started</a></li>
                </ul>
              </div>

              <div>
                <h3 className="font-pixel text-[10px] uppercase tracking-[0.12em] text-[#ffd166]">
                  Company
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#b3aacb]">
                  <li><a href="mailto:hello@bizbot.app" className="hover:text-white">Contact</a></li>
                  <li><a href="#top" className="hover:text-white">Privacy</a></li>
                  <li><a href="#top" className="hover:text-white">Terms</a></li>
                </ul>
              </div>
            </div>

            <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center sm:flex-row sm:text-left">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8c84a6]">
                © 2026 BizBot. All rights reserved.
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8c84a6]">
                Made with pixels &amp; Firestore
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}