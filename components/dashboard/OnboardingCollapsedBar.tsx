"use client";

import { CheckCircle2, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type OnboardingCollapsedBarProps = {
  remainingSteps: number;
  totalSteps: number;
  onClick: () => void;
};

export function OnboardingCollapsedBar({
  remainingSteps,
  totalSteps,
  onClick,
}: OnboardingCollapsedBarProps) {
  // Gamified copy based on remaining steps
  const getEncouragement = () => {
    if (remainingSteps === 1) return "Almost done! Just one last step.";
    if (remainingSteps === 2) return "You're flying! Won't take more than 20 seconds.";
    return "Keep going! You're making great progress.";
  };

  const progress = ((totalSteps - remainingSteps) / totalSteps) * 100;

  return (
    <motion.button
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onClick}
      className="group relative flex w-full items-center gap-4 overflow-hidden rounded-[24px] bg-surface-container-high p-4 text-left shadow-elevation-2 transition-all hover:bg-surface-container-highest hover:shadow-elevation-3"
    >
      {/* Progress Background */}
      <div 
        className="absolute bottom-0 left-0 h-1 bg-primary/20 transition-all duration-500"
        style={{ width: "100%" }}
      >
         <div 
          className="h-full bg-primary transition-all duration-500"
          style={{ width: `${progress}%` }}
         />
      </div>

      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <CheckCircle2 className="h-6 w-6" />
      </div>

      <div className="flex-1 space-y-0.5">
        <div className="flex items-center gap-2">
          <span className="font-display text-lg font-semibold text-foreground">
            {remainingSteps} step{remainingSteps !== 1 && "s"} left
          </span>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            {Math.round(progress)}% Complete
          </span>
        </div>
        <p className="text-sm text-foreground/60">
          {getEncouragement()}
        </p>
      </div>

      <div className="flex items-center gap-2 pr-2 text-sm font-semibold text-primary transition-transform group-hover:translate-x-1">
        Finish Setup
        <ChevronRight className="h-4 w-4" />
      </div>
    </motion.button>
  );
}

