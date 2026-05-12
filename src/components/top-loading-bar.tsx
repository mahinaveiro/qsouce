"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function TopLoadingBar() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [width, setWidth] = useState(0);
  const finishTimer = useRef<number | null>(null);
  const crawlTimer = useRef<number | null>(null);
  const fallbackTimer = useRef<number | null>(null);
  const previousPathname = useRef(pathname);

  useEffect(() => {
    function start() {
      if (finishTimer.current) window.clearTimeout(finishTimer.current);
      if (fallbackTimer.current) window.clearTimeout(fallbackTimer.current);
      setActive(true);
      setWidth(18);
      if (crawlTimer.current) window.clearInterval(crawlTimer.current);
      crawlTimer.current = window.setInterval(() => {
        setWidth((current) => Math.min(current + Math.max(2, (88 - current) * 0.12), 88));
      }, 220);
      fallbackTimer.current = window.setTimeout(() => {
        if (crawlTimer.current) window.clearInterval(crawlTimer.current);
        setWidth(100);
        finishTimer.current = window.setTimeout(() => {
          setActive(false);
          setWidth(0);
        }, 180);
      }, 1200);
    }

    function onPointerDown(event: PointerEvent) {
      const target = event.target as HTMLElement | null;
      const link = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (`${url.pathname}${url.search}` === `${window.location.pathname}${window.location.search}`) return;
      start();
    }

    function onSubmit(event: SubmitEvent) {
      const form = event.target as HTMLFormElement | null;
      if (form?.method?.toLowerCase() !== "dialog") start();
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("submit", onSubmit);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("submit", onSubmit);
      if (crawlTimer.current) window.clearInterval(crawlTimer.current);
      if (finishTimer.current) window.clearTimeout(finishTimer.current);
      if (fallbackTimer.current) window.clearTimeout(fallbackTimer.current);
    };
  }, []);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    if (!active) return;
    if (fallbackTimer.current) window.clearTimeout(fallbackTimer.current);
    if (crawlTimer.current) window.clearInterval(crawlTimer.current);
    finishTimer.current = window.setTimeout(() => {
      setWidth(100);
      finishTimer.current = window.setTimeout(() => {
        setActive(false);
        setWidth(0);
      }, 180);
    }, 0);
  }, [active, pathname]);

  return (
    <div
      className="fixed inset-x-0 top-0 z-[100] h-0.5 bg-transparent"
      aria-hidden="true"
    >
      <div
        className="h-full bg-accent transition-[width,opacity] duration-200 ease-out"
        style={{
          width: `${width}%`,
          opacity: active ? 1 : 0,
        }}
      />
    </div>
  );
}
