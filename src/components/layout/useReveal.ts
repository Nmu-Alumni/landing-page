import { useLayoutEffect } from "react";
import { resumeOpeningMotion } from "./openingMotion";

const SELECTOR = "[data-reveal]:not([data-shown])";

/**
 * Fades elements marked `data-reveal` up into place the first time they are scrolled into view.
 * Elements that arrive together follow one another. Nothing is ever hidden without JavaScript
 * or for people who ask their device for less motion (see "Motion" in globals.css).
 */
export function useReveal() {
  useLayoutEffect(() => {
    resumeOpeningMotion();
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const watched = new WeakSet<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach(({ target }, index) => {
        (target as HTMLElement).style.setProperty("--reveal-delay", `${Math.min(index, 5) * 90}ms`);
        target.setAttribute("data-shown", "");
        observer.unobserve(target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });

    const scan = () => document.querySelectorAll(SELECTOR).forEach((element) => {
      if (watched.has(element)) return;
      watched.add(element);
      observer.observe(element);
    });

    // The first page is already on screen as ready-made HTML: leave what is visible alone.
    document.querySelectorAll(SELECTOR).forEach((element) => {
      if (element.getBoundingClientRect().top < window.innerHeight) element.setAttribute("data-shown", "still");
    });
    document.documentElement.classList.add("motion");
    scan();

    // Pages and lists that load later.
    const changes = new MutationObserver(scan);
    changes.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      changes.disconnect();
      document.documentElement.classList.remove("motion");
    };
  }, []);
}
