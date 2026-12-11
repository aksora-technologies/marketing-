import React, { useState } from "react";
import { CurriculumHero } from "./CurriculumHero";
import { CurriculumRoadmap } from "./CurriculumRoadmap";
import { ShippingFlowDiagram } from "./ShippingFlowDiagram";
import { CurriculumKnowledgeMaps } from "./CurriculumKnowledgeMaps";
import { FullCurriculumExplorer } from "./FullCurriculumExplorer";
import { LearningPathsSection } from "./LearningPathsSection";
import { PracticalLearningSection } from "./PracticalLearningSection";

interface CurriculumPageProps {
  onBackToOverview: () => void;
}

export const CurriculumPage: React.FC<CurriculumPageProps> = ({ onBackToOverview }) => {
  const [focusedPartNumber, setFocusedPartNumber] = useState<number | null>(null);

  const handleJumpToPartInExplorer = (partNumber: number) => {
    setFocusedPartNumber(partNumber);
    setTimeout(() => {
      const target = document.getElementById(`part-${partNumber}`) || document.getElementById("curriculum-explorer");
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  return (
    <div className="bg-[#F7FAFF] text-[#172033]">
      <CurriculumHero onBackToOverview={onBackToOverview} />
      <CurriculumRoadmap onJumpToPartInExplorer={handleJumpToPartInExplorer} />
      <ShippingFlowDiagram />
      <CurriculumKnowledgeMaps />
      <FullCurriculumExplorer focusedPartNumber={focusedPartNumber} />
      <LearningPathsSection onJumpToPartInExplorer={handleJumpToPartInExplorer} />
      <PracticalLearningSection onJumpToPartInExplorer={handleJumpToPartInExplorer} />
    </div>
  );
};
