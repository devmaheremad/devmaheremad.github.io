"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";
type Stat = { value: number; prefix: string; suffix: string; label: string };

export default function Stats({ items }: { items: Stat[] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".st-num").forEach((el) => {
        const target = Number(el.dataset.value);
        const obj = { n: 0 };
        gsap.to(obj, {
          n: target,
          duration: 2.2,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onUpdate: () => void (el.textContent = String(Math.round(obj.n))),
        });
      });
      gsap.from(".st-item", {
        y: 60,
        opacity: 0,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: root.current, start: "top 80%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} data-sound="stats" className="border-y border-line px-5 py-16 sm:px-10">
      <ul className="grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-3 xl:grid-cols-5">
        {items.map((s) => (
          <li key={s.label} className="st-item">
            {/* Below ~414px the widest figure ("95%+", 4.1 font-sizes) is sized to its half of the row; above that, as before. */}
            <p className="font-display text-[clamp(1.75rem,min(calc((100vw_-_4.5rem)/8.4),max(2.6rem,5vw)),4.8rem)] font-extrabold leading-none tracking-tight">
              {/* Left to right on the Arabic page too, or "5+" would read "+5". */}
              <bdi dir="ltr">
                <span className="text-gradient">{s.prefix}</span>
                <span className="st-num tabular-nums" data-value={s.value}>
                  {s.value}
                </span>
                <span className="text-gradient">{s.suffix}</span>
              </bdi>
            </p>
            <p className="mt-3 max-w-[20ch] text-sm leading-snug text-muted">{s.label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
