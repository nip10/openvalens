/**
 * Shared GSAP + ScrollTrigger motion choreographer for subpages (`/features`,
 * `/features/*`, `/learn`, `/learn/*`, `/devices`, `/tools`, etc.).
 * Keeps all text and cards 100% legible on paint (never traps cards at zero
 * opacity), adds a scrubbed reading progress bar on articles, staggers cards
 * with tactile lift on scroll, floats hero visuals subtly, and tracks the
 * active heading in the sticky article table of contents.
 */
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const CARD_SELECTOR = [
  ".feature-card",
  ".feature-can li",
  ".feature-steps li",
  ".feature-page .rows li",
  ".feature-page .faq article",
  ".compare-list li",
  ".platform-card",
  ".status-row",
  ".learn-faq-card",
].join(", ");

export function PageMotion() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // 1. Reading progress bar (articles & long docs)
        const progressBar = document.querySelector<HTMLElement>(".reading-progress-fill");
        const articleEl = document.querySelector<HTMLElement>(".learn-article-body, .doc-body");
        if (progressBar && articleEl) {
          gsap.to(progressBar, {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: articleEl,
              start: "top 15%",
              end: "bottom 75%",
              scrub: 0.2,
            },
          });
        }

        // 2. Gentle entrance lift on hero stage (always fully opaque)
        const hero = document.querySelector<HTMLElement>(
          ".feature-hero-stage, .learn-hero, .sub-hero",
        );
        if (hero) {
          gsap.fromTo(
            hero,
            { y: 16 },
            { y: 0, duration: 0.52, ease: "power3.out", clearProps: "transform" },
          );
        }

        // 3. Subtle scrubbed depth on hero screenshot
        const shot = document.querySelector<HTMLElement>(".feature-hero-stage .feature-shot");
        if (shot) {
          gsap.to(shot, {
            y: -14,
            ease: "none",
            scrollTrigger: {
              trigger: shot,
              start: "top 80%",
              end: "bottom top",
              scrub: 0.4,
            },
          });
        }

        // 4. Staggered tactile lift for cards (never hides content at opacity 0)
        const allCards = gsap.utils.toArray<HTMLElement>(CARD_SELECTOR);
        if (allCards.length > 0) {
          const foldY = window.innerHeight * 0.96;
          const aboveFold = allCards.filter((el) => el.getBoundingClientRect().top < foldY);
          const belowFold = allCards.filter((el) => el.getBoundingClientRect().top >= foldY);

          if (aboveFold.length > 0) {
            gsap.fromTo(
              aboveFold,
              { y: 14 },
              {
                y: 0,
                duration: 0.45,
                stagger: 0.04,
                ease: "power3.out",
                clearProps: "transform",
              },
            );
          }

          if (belowFold.length > 0) {
            ScrollTrigger.batch(belowFold, {
              start: "top 92%",
              once: true,
              onEnter: (batch) => {
                gsap.fromTo(
                  batch,
                  { y: 26, scale: 0.985 },
                  {
                    y: 0,
                    scale: 1,
                    duration: 0.52,
                    stagger: 0.055,
                    ease: "power3.out",
                    clearProps: "transform",
                  },
                );
              },
            });
          }
        }

        // 5. Signature bottom CTA band lift on scroll (always fully opaque)
        const ctaBands = gsap.utils.toArray<HTMLElement>(".feature-cta, .learn-cta");
        for (const band of ctaBands) {
          gsap.fromTo(
            band,
            { y: 22, scale: 0.988 },
            {
              y: 0,
              scale: 1,
              duration: 0.55,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: band,
                start: "top 90%",
                once: true,
              },
            },
          );
        }
      });

      // 6. Sticky TOC active-heading highlight (works even under reduced motion)
      const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-toc-link]"));
      if (tocLinks.length > 0) {
        const setActive = (id: string) => {
          for (const link of tocLinks) {
            const active = link.dataset.tocLink === id;
            link.classList.toggle("is-active", active);
            if (active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          }
        };
        setActive(tocLinks[0]!.dataset.tocLink ?? "");

        for (const link of tocLinks) {
          const id = link.dataset.tocLink;
          if (!id) continue;
          const heading = document.getElementById(id);
          if (!heading) continue;
          ScrollTrigger.create({
            trigger: heading,
            start: "top 32%",
            end: "bottom top",
            onEnter: () => setActive(id),
            onEnterBack: () => setActive(id),
          });
        }
      }
    });

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return null;
}
