"use client";

import { CircularGallery } from "@/components/ui/circular-gallery";
import { projects } from "@/lib/data";
import { SectionHead } from "./section-head";

export function Orbit() {
  const items = projects
    .filter((p) => p.shot)
    .map((p) => ({ id: p.slug, image: `/shots/${p.shot}.webp`, title: p.name, subtitle: p.tagline, href: p.live }));

  return (
    <section id="orbit" className="relative overflow-hidden py-28" data-cursor="signal">
      <div className="px-4 sm:px-8 lg:px-12">
        <SectionHead
          label={`The orbit · ${items.length} live sites`}
          title="Everything deployed"
          aside="Every site I have live, on one ring. Drag or flick it to spin, scroll to give it a push, and click a front card to visit."
        />
      </div>
      <CircularGallery items={items} className="mt-6" />
    </section>
  );
}
