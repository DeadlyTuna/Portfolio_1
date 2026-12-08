"use client";

import * as React from "react";
import { ArrowUp, Camera, Code2, Copy, Globe2, Sparkles, SquareArrowOutUpRight, CornerDownRight } from "lucide-react";
import { toast } from "sonner";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { projects, site } from "@/lib/data";
import { scrollToTarget } from "./smooth-scroll";
import { useChaos } from "./chaos";

export const sections = [
  { id: "top", label: "Start" },
  { id: "spec", label: "Spec sheet" },
  { id: "work", label: "Selected work" },
  { id: "orbit", label: "The orbit" },
  { id: "index", label: "Every repo" },
  { id: "log", label: "Ship log" },
  { id: "skills", label: "Technical skills" },
  { id: "bench", label: "The bench" },
  { id: "trace", label: "Education" },
  { id: "darkroom", label: "Darkroom" },
  { id: "journal", label: "Field journal" },
  { id: "exposure", label: "Exposure log" },
  { id: "contact", label: "Contact" },
];

export const openCommandMenu = () => window.dispatchEvent(new Event("open-command"));

export function CommandMenu() {
  const [open, setOpen] = React.useState(false);
  const { chaos, toggle } = useChaos();

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-command", onOpen);
    };
  }, []);

  const run = (fn: () => void) => {
    setOpen(false);
    // Let the dialog close before scrolling so focus restore doesn't fight it.
    setTimeout(fn, 60);
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Jump anywhere" description="Go to a section, open a project, or run an action.">
      <Command className="bg-[var(--ink-2)]">
        <CommandInput placeholder="Go to a section, open a project…" />
        <CommandList data-lenis-prevent>
          <CommandEmpty>Nothing matches. Try a project name like “Vigil”.</CommandEmpty>
          <CommandGroup heading="Go to">
            {sections.map((s) => (
              <CommandItem key={s.id} onSelect={() => run(() => scrollToTarget(s.id === "top" ? 0 : `#${s.id}`))}>
                <CornerDownRight />
                {s.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Open a project">
            {projects.map((p) => (
              <CommandItem key={p.slug} value={`${p.name} ${p.tagline}`} onSelect={() => run(() => window.open(p.live ?? p.repo, "_blank", "noreferrer"))}>
                {p.live ? <Globe2 /> : <Code2 />}
                {p.name}
                <CommandShortcut>{p.live ? "live" : "repo"}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem onSelect={() => run(toggle)}>
              <Sparkles />
              {chaos ? "Turn chaos mode off" : "Chaos mode"}
              <CommandShortcut>↑↑↓↓←→←→BA</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run(() => window.open(site.photography, "_blank", "noreferrer"))}>
              <Camera />
              Open the photography portfolio
            </CommandItem>
            <CommandItem onSelect={() => run(() => window.open(site.github, "_blank", "noreferrer"))}>
              <SquareArrowOutUpRight />
              Open GitHub
            </CommandItem>
            <CommandItem
              onSelect={() =>
                run(() => {
                  void navigator.clipboard.writeText(site.github);
                  toast("Copied the GitHub link");
                })
              }
            >
              <Copy />
              Copy GitHub link
            </CommandItem>
            <CommandItem onSelect={() => run(() => scrollToTarget(0))}>
              <ArrowUp />
              Back to the top
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
