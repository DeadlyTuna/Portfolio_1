import { Preloader } from "@/components/site/preloader";
import { Nav } from "@/components/site/nav";
import { Hero } from "@/components/site/hero";
import { Marquee } from "@/components/site/marquee";
import { SpecSheet } from "@/components/site/spec-sheet";
import { SelectedWork } from "@/components/site/selected-work";
import { Orbit } from "@/components/site/orbit";
import { ProjectIndex } from "@/components/site/project-index";
import { Skills } from "@/components/site/skills";
import { Bench } from "@/components/site/bench";
import { ShipLog } from "@/components/site/ship-log";
import { EducationTrace } from "@/components/site/education-trace";
import { Darkroom } from "@/components/site/darkroom";
import { FieldJournal } from "@/components/site/field-journal";
import { ExposureLog } from "@/components/site/exposure-log";
import { Contact } from "@/components/site/contact";

export default function Home() {
  return (
    <>
      <Preloader />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <SpecSheet />
        <SelectedWork />
        <Orbit />
        <ProjectIndex />
        <ShipLog />
        <Skills />
        <Bench />
        <EducationTrace />
        <Darkroom />
        <FieldJournal />
        <ExposureLog />
        <Contact />
      </main>
    </>
  );
}
