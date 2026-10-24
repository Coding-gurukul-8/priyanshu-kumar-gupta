"use client";

import { AnimatePresence } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { NetflixIntro } from "./intros/NetflixIntro";
import { GoogleIntro } from "./intros/GoogleIntro";
import { AppleIntro } from "./intros/AppleIntro";
import { AmazonIntro } from "./intros/AmazonIntro";
import { MetaIntro } from "./intros/MetaIntro";
import { AdobeIntro } from "./intros/AdobeIntro";
import { ClassicIntro } from "./intros/ClassicIntro";

export function IntroRouter() {
  const { stage, company, finishIntro } = useApp();
  const active = stage === "intro";

  return (
    <AnimatePresence>
      {active && company === "netflix" && (
        <NetflixIntro key="intro-netflix" onComplete={finishIntro} />
      )}
      {active && company === "google" && (
        <GoogleIntro key="intro-google" onComplete={finishIntro} />
      )}
      {active && company === "apple" && (
        <AppleIntro key="intro-apple" onComplete={finishIntro} />
      )}
      {active && company === "amazon" && (
        <AmazonIntro key="intro-amazon" onComplete={finishIntro} />
      )}
      {active && company === "meta" && (
        <MetaIntro key="intro-meta" onComplete={finishIntro} />
      )}
      {active && company === "adobe" && (
        <AdobeIntro key="intro-adobe" onComplete={finishIntro} />
      )}
      {active && company === "classic" && (
        <ClassicIntro key="intro-classic" onComplete={finishIntro} />
      )}
    </AnimatePresence>
  );
}
