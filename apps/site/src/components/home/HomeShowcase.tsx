/**
 * Production Bloom Gallery landing experience (`/` and `/pt`).
 * 3 focused visual beats with GSAP ScrollTrigger pinned feature choreography,
 * zero walls of text, zero full-page screenshots, and full reduced-motion
 * accessibility. Styling lives in `/styles.css` (zero inline style attributes).
 */
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Locale } from "../../lib/site";
import {
  LabsWidgetMock,
  MealsWidgetMock,
  SleepWidgetMock,
  TodayWidgetMock,
  WatchSyncMock,
  WorkoutsWidgetMock,
} from "./FocusedMocks";

gsap.registerPlugin(ScrollTrigger);

export interface HomeShowcaseProps {
  locale: Locale;
  androidCount: string;
  iphoneCount: string;
  offer: { trial: string; prices: string; end: string };
  monthlyAmount: string;
  monthlyPer: string;
  yearlyAmount: string;
  yearlyPer: string;
  vat: string;
  trialLabel: string;
  demoLabel: string;
  urls: {
    signupHero: string;
    signupPricing: string;
    demoHero: string;
    devices: string;
    privacy: string;
  };
}

const SLIDE_COPY = {
  en: {
    headline: "All your health, in one place.",
    subline: (androidCount: string) =>
      `Labs, sleep, meals, workouts & ${androidCount} wearables. OpenValens Cloud is hosted in the EU.`,
    scrollCue: "Scroll ↓",
    keepScrolling: "Keep scrolling ↓",
    slides: [
      {
        id: "sleep",
        label: "Sleep",
        tone: "sleep",
        bg: "#ece5fa",
        fg: "#2a1d4d",
        darkBg: "#1b1626",
        darkFg: "#efe9fc",
        tagline: "Every night’s stages, straight from your wearable.",
      },
      {
        id: "labs",
        label: "Labs",
        tone: "labs",
        bg: "#dfeff6",
        fg: "#153746",
        darkBg: "#131e24",
        darkFg: "#dff1f9",
        tagline: "Blood test markers over time, printable for your doctor.",
      },
      {
        id: "meals",
        label: "Meals",
        tone: "food",
        bg: "#faedd3",
        fg: "#473009",
        darkBg: "#211a12",
        darkFg: "#fbf0da",
        tagline: "USDA & Open Food Facts, with zero ads.",
      },
      {
        id: "workouts",
        label: "Workouts",
        tone: "steps",
        bg: "#fbe4d7",
        fg: "#4c210e",
        darkBg: "#231713",
        darkFg: "#fce7dc",
        tagline: "Watch sessions & strength logs on one timeline.",
      },
      {
        id: "wearables",
        label: "Wearables",
        tone: "sage",
        bg: "#e5f0e1",
        fg: "#1e361a",
        darkBg: "#141f15",
        darkFg: "#e4f3e1",
        tagline: "Wearables straight into your record. No maker cloud.",
      },
    ],
    cards: {
      wearTitle: "Supported wearables",
      wearSub: (iphoneCount: string) => `${iphoneCount} on iPhone · No maker app`,
      wearLink: "Check your wearable →",
      cloudTitle: (monthlyLabel: string, yearlyLabel: string) =>
        `EU Cloud · ${monthlyLabel} or ${yearlyLabel}`,
      cloudSub: (vat: string) => `30 days free · No card · Family included · ${vat}`,
      privacyBig: "EU",
      privacyTitle: "Private & open source",
      privacySub: "Hosted in Germany · Zero ads · Export JSON anytime",
      privacyLink: "Privacy & data →",
    },
  },
  pt: {
    headline: "Toda a sua saúde, num só lugar.",
    subline: (androidCount: string) =>
      `Análises, sono, refeições, treinos e ${androidCount} dispositivos. O OpenValens Cloud está alojado na UE.`,
    scrollCue: "Desça ↓",
    keepScrolling: "Continue ↓",
    slides: [
      {
        id: "sleep",
        label: "Sono",
        tone: "sleep",
        bg: "#ece5fa",
        fg: "#2a1d4d",
        darkBg: "#1b1626",
        darkFg: "#efe9fc",
        tagline: "As fases de cada noite, direto do seu dispositivo.",
      },
      {
        id: "labs",
        label: "Análises",
        tone: "labs",
        bg: "#dfeff6",
        fg: "#153746",
        darkBg: "#131e24",
        darkFg: "#dff1f9",
        tagline: "Resultados parâmetro a parâmetro, prontos a imprimir para o médico.",
      },
      {
        id: "meals",
        label: "Refeições",
        tone: "food",
        bg: "#faedd3",
        fg: "#473009",
        darkBg: "#211a12",
        darkFg: "#fbf0da",
        tagline: "Catálogos USDA e Open Food Facts, sem anúncios.",
      },
      {
        id: "workouts",
        label: "Treinos",
        tone: "steps",
        bg: "#fbe4d7",
        fg: "#4c210e",
        darkBg: "#231713",
        darkFg: "#fce7dc",
        tagline: "Sessões do relógio e treinos na mesma linha temporal.",
      },
      {
        id: "wearables",
        label: "Dispositivos",
        tone: "sage",
        bg: "#e5f0e1",
        fg: "#1e361a",
        darkBg: "#141f15",
        darkFg: "#e4f3e1",
        tagline: "Os seus dispositivos direto para o seu registo. Sem a nuvem do fabricante.",
      },
    ],
    cards: {
      wearTitle: "Dispositivos suportados",
      wearSub: (iphoneCount: string) => `${iphoneCount} no iPhone · Sem aplicação do fabricante`,
      wearLink: "Ver dispositivos →",
      cloudTitle: (monthlyLabel: string, yearlyLabel: string) =>
        `Cloud na UE · ${monthlyLabel} ou ${yearlyLabel}`,
      cloudSub: (vat: string) => `30 dias gratuitos · Sem cartão · Família incluída · ${vat}`,
      privacyBig: "UE",
      privacyTitle: "Privado e de código aberto",
      privacySub: "Alojado na Alemanha · Sem anúncios · Exporte em JSON",
      privacyLink: "Privacidade e dados →",
    },
  },
} as const;

export function HomeShowcase(props: HomeShowcaseProps) {
  const {
    locale,
    androidCount,
    iphoneCount,
    monthlyAmount,
    monthlyPer,
    yearlyAmount,
    yearlyPer,
    vat,
  } = props;
  const copy = SLIDE_COPY[locale];
  const slides = copy.slides;

  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const progressFillRef = useRef<HTMLSpanElement>(null);
  const stripRef = useRef<HTMLElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const activeIdxRef = useRef(0);

  const [idx, setIdx] = useState(0);
  const slide = slides[idx] ?? slides[0];
  const isDark = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;

  const transitionToSlide = (nextIdx: number, immediate = false) => {
    const prevIdx = activeIdxRef.current;
    activeIdxRef.current = nextIdx;
    setIdx(nextIdx);

    const stageEl = stageRef.current;
    const nextSlide = slides[nextIdx] ?? slides[0];
    const dark = isDark();

    if (stageEl) {
      gsap.to(stageEl, {
        backgroundColor: dark ? nextSlide.darkBg : nextSlide.bg,
        color: dark ? nextSlide.darkFg : nextSlide.fg,
        duration: immediate ? 0 : 0.55,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    slideRefs.current.forEach((el, i) => {
      if (!el) return;
      if (i === nextIdx) {
        gsap.killTweensOf(el);
        if (immediate) {
          gsap.set(el, { autoAlpha: 1, y: 0, scale: 1, pointerEvents: "auto" });
        } else {
          const dir = nextIdx >= prevIdx ? 1 : -1;
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: dir * 42, scale: 0.96, pointerEvents: "auto" },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.52, ease: "power3.out" },
          );
          const sleepSegs = el.querySelectorAll(".fm-seg");
          if (sleepSegs.length) {
            gsap.fromTo(
              sleepSegs,
              { scaleX: 0, transformOrigin: "left center" },
              { scaleX: 1, duration: 0.45, stagger: 0.06, ease: "power2.out", delay: 0.1 },
            );
          }
          const labCards = el.querySelectorAll(".fm-lab-card");
          if (labCards.length) {
            gsap.fromTo(
              labCards,
              { y: 16, autoAlpha: 0 },
              {
                y: 0,
                autoAlpha: 1,
                duration: 0.36,
                stagger: 0.045,
                ease: "power2.out",
                delay: 0.08,
              },
            );
          }
          const macroBars = el.querySelectorAll(".fm-bar-fill");
          if (macroBars.length) {
            gsap.fromTo(
              macroBars,
              { scaleX: 0, transformOrigin: "left center" },
              { scaleX: 1, duration: 0.5, stagger: 0.06, ease: "power2.out", delay: 0.12 },
            );
          }
          const weekBars = el.querySelectorAll(".fm-bar-stick");
          if (weekBars.length) {
            gsap.fromTo(
              weekBars,
              { scaleY: 0, transformOrigin: "bottom center" },
              { scaleY: 1, duration: 0.45, stagger: 0.045, ease: "back.out(1.4)", delay: 0.1 },
            );
          }
          const streamPills = el.querySelectorAll(".fm-stream-pill");
          if (streamPills.length) {
            gsap.fromTo(
              streamPills,
              { x: -28, autoAlpha: 0 },
              {
                x: 0,
                autoAlpha: 1,
                duration: 0.48,
                stagger: 0.08,
                ease: "power2.out",
                delay: 0.08,
              },
            );
          }
          const brandPills = el.querySelectorAll(".fm-brand-pill");
          if (brandPills.length) {
            gsap.fromTo(
              brandPills,
              { x: -14, autoAlpha: 0 },
              {
                x: 0,
                autoAlpha: 1,
                duration: 0.38,
                stagger: 0.05,
                ease: "power2.out",
                delay: 0.04,
              },
            );
          }
          const hubCard = el.querySelector(".fm-hub-card");
          if (hubCard) {
            gsap.fromTo(
              hubCard,
              { scale: 0.92, autoAlpha: 0 },
              { scale: 1, autoAlpha: 1, duration: 0.45, ease: "back.out(1.4)", delay: 0.16 },
            );
          }
        }
      } else {
        gsap.killTweensOf(el);
        if (immediate) {
          gsap.set(el, { autoAlpha: 0, y: 0, scale: 0.96, pointerEvents: "none" });
        } else if (i === prevIdx) {
          const dir = nextIdx >= prevIdx ? -1 : 1;
          gsap.to(el, {
            autoAlpha: 0,
            y: dir * 34,
            scale: 0.96,
            duration: 0.34,
            ease: "power2.inOut",
            pointerEvents: "none",
          });
        } else {
          gsap.set(el, { autoAlpha: 0, pointerEvents: "none" });
        }
      }
    });
  };

  useEffect(() => {
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      transitionToSlide(0, true);

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (heroRef.current) {
          const heroEls = heroRef.current.querySelectorAll(".home-reveal");
          gsap.fromTo(
            heroEls,
            { y: 18 },
            { y: 0, duration: 0.55, stagger: 0.06, ease: "power3.out", clearProps: "transform" },
          );

          const heroBars = heroRef.current.querySelectorAll(".fm-bar-fill");
          gsap.fromTo(
            heroBars,
            { scaleX: 0, transformOrigin: "left center" },
            { scaleX: 1, duration: 0.65, stagger: 0.07, delay: 0.15, ease: "power2.out" },
          );

          const sparkPath = heroRef.current.querySelector<SVGPathElement>(
            ".fm-spark path[fill='none']",
          );
          if (sparkPath) {
            const len = sparkPath.getTotalLength();
            gsap.fromTo(
              sparkPath,
              { strokeDasharray: len, strokeDashoffset: len },
              { strokeDashoffset: 0, duration: 0.95, delay: 0.2, ease: "power2.out" },
            );
          }

          const heroMock = heroRef.current.querySelector(".home-mock-hero");
          if (heroMock) {
            gsap.to(heroMock, {
              y: -24,
              ease: "none",
              scrollTrigger: {
                trigger: heroRef.current,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
            });
          }
        }

        if (stageRef.current) {
          const total = slides.length;
          triggerRef.current = ScrollTrigger.create({
            trigger: stageRef.current,
            start: "top top",
            end: `+=${total * 560}`,
            pin: true,
            scrub: 0.4,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (progressFillRef.current) {
                gsap.set(progressFillRef.current, { scaleX: self.progress });
              }
              const nextIdx = Math.min(total - 1, Math.floor(self.progress * total));
              if (nextIdx !== activeIdxRef.current) {
                transitionToSlide(nextIdx);
              }
            },
          });
        }

        if (stripRef.current) {
          const cards = stripRef.current.querySelectorAll(".home-stat-card");
          gsap.from(cards, {
            y: 32,
            autoAlpha: 0,
            duration: 0.55,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: stripRef.current,
              start: "top 84%",
              once: true,
            },
          });
        }
      });
    }, rootRef);

    const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const onThemeChange = () => transitionToSlide(activeIdxRef.current, true);
    darkQuery.addEventListener("change", onThemeChange);

    return () => {
      darkQuery.removeEventListener("change", onThemeChange);
      triggerRef.current = null;
      mm.revert();
      ctx.revert();
    };
  }, []);

  const handlePillClick = (targetIdx: number) => {
    const st = triggerRef.current;
    if (st) {
      const total = slides.length;
      const targetProgress = (targetIdx + 0.15) / total;
      const y = st.start + targetProgress * (st.end - st.start);
      window.scrollTo({ top: y, behavior: "smooth" });
    } else {
      transitionToSlide(targetIdx);
    }
  };

  return (
    <div ref={rootRef} className="home-bloom">
      {/* Beat 1 · Centered Hero + Focused Today Widget */}
      <section ref={heroRef} className="wrap home-hero" aria-labelledby="hero-title">
        <h1 id="hero-title" className="home-reveal">
          {copy.headline}
        </h1>
        <p className="home-hero-line home-reveal">{copy.subline(androidCount)}</p>
        <div className="actions home-hero-ctas home-reveal">
          <a className="button primary" href={props.urls.signupHero}>
            {props.trialLabel}
          </a>
          <a className="button secondary" href={props.urls.demoHero}>
            {props.demoLabel}
          </a>
        </div>

        <p className="home-trial-note home-reveal">
          {props.offer.trial} <a href="#pricing">{props.offer.prices}</a> {props.offer.end}
        </p>
        <div className="home-mock-hero home-reveal">
          <TodayWidgetMock locale={locale} theme="light" />
        </div>
      </section>

      {/* Beat 2 · Pinned GSAP ScrollTrigger Feature Stage */}
      <section
        id="features"
        ref={stageRef}
        className={`home-scroll-stage tone-${slide.tone}`}
        aria-label={locale === "pt" ? "Funcionalidades do OpenValens" : "OpenValens features"}
      >
        <div className="wrap home-scroll-inner">
          <div className="home-scroll-top">
            <span className="home-scroll-counter">
              {String(idx + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
            </span>

            <div className="home-gallery-pills" role="tablist" aria-label="Features">
              {slides.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === i}
                  className="home-gal-pill"
                  onClick={() => handlePillClick(i)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <span className="home-scroll-cue">
              {idx < slides.length - 1 ? copy.scrollCue : copy.keepScrolling}
            </span>
          </div>

          <div className="home-scroll-track" aria-hidden="true">
            <span ref={progressFillRef} className="home-scroll-fill" />
          </div>

          <div className="home-slide-stack">
            <div
              ref={(el) => {
                slideRefs.current[0] = el;
              }}
              className="home-slide-layer"
            >
              <SleepWidgetMock locale={locale} theme="light" />
            </div>
            <div
              ref={(el) => {
                slideRefs.current[1] = el;
              }}
              className="home-slide-layer"
            >
              <LabsWidgetMock locale={locale} theme="light" />
            </div>
            <div
              ref={(el) => {
                slideRefs.current[2] = el;
              }}
              className="home-slide-layer"
            >
              <MealsWidgetMock locale={locale} theme="light" />
            </div>
            <div
              ref={(el) => {
                slideRefs.current[3] = el;
              }}
              className="home-slide-layer"
            >
              <WorkoutsWidgetMock locale={locale} theme="light" />
            </div>
            <div
              ref={(el) => {
                slideRefs.current[4] = el;
              }}
              className="home-slide-layer"
            >
              <WatchSyncMock
                locale={locale}
                theme="light"
                androidCount={androidCount}
                iphoneCount={iphoneCount}
              />
            </div>
          </div>

          <p className="home-gallery-tagline">{slide.tagline}</p>
        </div>
      </section>

      {/* Beat 3 · 3-Stat Bottom Action Strip */}
      <section
        id="pricing"
        ref={stripRef}
        className="wrap home-strip-sec"
        aria-label={locale === "pt" ? "Preços e detalhes" : "Pricing and overview"}
      >
        <div className="home-strip">
          <div className="home-stat-card">
            <div>
              <span className="home-stat-big">{androidCount}</span>
              <span className="home-stat-title">{copy.cards.wearTitle}</span>
              <span className="home-stat-sub">{copy.cards.wearSub(iphoneCount)}</span>
            </div>
            <a className="home-card-link" href={props.urls.devices}>
              {copy.cards.wearLink}
            </a>
          </div>

          <div className="home-stat-card is-accent">
            <div>
              <span className="home-stat-big">{monthlyAmount}</span>
              <span className="home-stat-title">
                {copy.cards.cloudTitle(
                  locale === "pt"
                    ? `${monthlyAmount}${monthlyPer.replaceAll(" ", "")}`
                    : `${monthlyAmount}${monthlyPer}`,
                  locale === "pt"
                    ? `${yearlyAmount}${yearlyPer.replaceAll(" ", "")}`
                    : `${yearlyAmount}${yearlyPer}`,
                )}
              </span>
              <span className="home-stat-sub">{copy.cards.cloudSub(vat)}</span>
            </div>
            <a className="home-card-link" href={props.urls.signupPricing}>
              {props.trialLabel} →
            </a>
          </div>

          <div className="home-stat-card">
            <div>
              <span className="home-stat-big">{copy.cards.privacyBig}</span>
              <span className="home-stat-title">{copy.cards.privacyTitle}</span>
              <span className="home-stat-sub">{copy.cards.privacySub}</span>
            </div>
            <a className="home-card-link" href={props.urls.privacy}>
              {copy.cards.privacyLink}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
