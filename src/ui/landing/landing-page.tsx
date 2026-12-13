import "./landing.css";
import { Roles, Payment, Trust } from "./audience";
import { Hero, LandingNav } from "./hero";
import { FinalCta, Faq, LandingFooter, Pricing } from "./pricing";
import { LineUp, Modules, NicheStrip, Problem, Steps } from "./sections";
import { Value } from "./value";

/** "/" — Tudor's Pairo landing, with the team's modules, payment and prices in lei. Every CTA opens /intra. */
export function LandingPage() {
  return (
    <div className="landing landing-grain">
      <LandingNav />
      <main>
        <Hero />
        <NicheStrip />
        <Value />
        <Problem />
        <Steps />
        <LineUp />
        <Modules />
        <Roles />
        <Payment />
        <Trust />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}
