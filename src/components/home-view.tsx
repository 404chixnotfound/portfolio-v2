import { About } from "@/components/home/about";
import { Contact } from "@/components/home/contact";
import { Hero } from "@/components/home/hero";
import { Skills } from "@/components/home/skills";
import { Work } from "@/components/home/work";
import { WrapBand } from "@/components/home/wrap-band";

export function HomeView() {
  return (
    <main id="main">
      <Hero />
      <About />
      <Work />
      <Skills />
      <WrapBand />
      <Contact />
    </main>
  );
}
