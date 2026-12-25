import React from "react";
import { ThreeCreativeHero } from "@/components/three-creative-hero";
import {
  ApbdesAndWartaMagazine,
  BumdesMagazineLookbook,
  LeadershipTimelineBand,
  MissionEditorialIndex,
  SuratDirectoryAccordion,
} from "@/components/home-interactive";

export default function HomePage() {
  return (
    <>
      <ThreeCreativeHero />
      <LeadershipTimelineBand />
      <MissionEditorialIndex />
      <BumdesMagazineLookbook />
      <SuratDirectoryAccordion />
      <ApbdesAndWartaMagazine />
    </>
  );
}
