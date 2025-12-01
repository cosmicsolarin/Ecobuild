import React, { FC } from "react";
import { Page, PipelineStatus } from "@/types";
import {
  FileText,
  Scan,
  SlidersHorizontal,
  Columns,
  Sheet,
  CheckCircle,
  Lock,
} from "lucide-react";

interface StepperProps {
  activePage: Page;
  status: PipelineStatus;
  onStepClick: (page: Page) => void;
}

// --- NEW: Define the steps for our professional pipeline ---
const pipelineSteps = [
  {
    name: "Inputs",
    page: "INPUT_PARAMETERS",
    icon: FileText,
    statusKey: "inputs",
  },
  {
    name: "Quantities",
    page: "QUANTITY_TAKEOFF",
    icon: Scan,
    statusKey: "quantities",
  },
  {
    name: "Strategy",
    page: "STRATEGY",
    icon: SlidersHorizontal,
    statusKey: "strategy",
  },
  {
    name: "Compare",
    page: "COMPARE",
    icon: Columns,
    statusKey: "compare",
  },
  {
    name: "Report",
    page: "REPORT",
    icon: Sheet,
    statusKey: "report",
  },
];

// This helper determines the status of a step based on pipeline progress
const getStepStatus = (
  step: (typeof pipelineSteps)[0],
  activePage: Page,
  pipelineStatus: PipelineStatus
): "complete" | "active" | "locked" | "pending" => {
  const stepStatus = pipelineStatus[step.statusKey as keyof PipelineStatus];

  if (activePage === step.page) {
    return "active";
  }

  if (stepStatus === "complete") {
    return "complete";
  }

  // Determine if the step is locked
  // A step is locked if the *previous* step is not complete.
  switch (step.page) {
    case "INPUT_PARAMETERS":
      return "pending"; // First step is never locked
    case "QUANTITY_TAKEOFF":
      return pipelineStatus.inputs === "complete" ? "pending" : "locked";
    case "STRATEGY":
      return pipelineStatus.quantities === "complete" ? "pending" : "locked";
    case "COMPARE":
      return pipelineStatus.quantities === "complete" ? "pending" : "locked";
    case "REPORT":
      return pipelineStatus.quantities === "complete" ? "pending" : "locked";
    default:
      return "locked";
  }
};

/**
 * A professional, multi-step pipeline component (like in STAAD Pro).
 */
export const Stepper: FC<StepperProps> = ({
  activePage,
  status,
  onStepClick,
}) => {
  return (
    <nav className="w-full mb-8">
      {/* This list contains the 5 steps. The 'items-start' is important
        to align the connecting lines correctly.
      */}
      <ol className="flex items-start">
        {pipelineSteps.map((step, index) => {
          const stepStatus = getStepStatus(step, activePage, status);
          const isLastStep = index === pipelineSteps.length - 1;

          let statusColorClasses = {
            iconBg: "bg-gray-200 border-gray-300",
            iconText: "text-gray-500",
            text: "text-gray-500",
            line: "border-gray-300",
          };

          let isClickable = false;

          if (stepStatus === "complete") {
            statusColorClasses = {
              iconBg: "bg-green-100 border-green-300",
              iconText: "text-green-700",
              text: "text-gray-700 font-medium",
              line: "border-green-300",
            };
            isClickable = true;
          } else if (stepStatus === "active") {
            statusColorClasses = {
              iconBg: "bg-teal-600 border-teal-700",
              iconText: "text-white",
              text: "text-teal-700 font-bold",
              line: "border-gray-300",
            };
            isClickable = true;
          } else if (stepStatus === "pending") {
            isClickable = true;
          }

          const Icon = step.icon;

          return (
            <li key={step.page} className="relative flex-1">
              {/* --- Step Button --- */}
              <button
                onClick={() => isClickable && onStepClick(step.page)}
                disabled={!isClickable}
                className={`flex flex-col items-center w-full text-center group ${
                  isClickable ? "cursor-pointer" : "cursor-not-allowed"
                }`}
              >
                {/* Icon Circle */}
                <div
                  className={`flex items-center justify-center w-12 h-12 border-2 rounded-full transition-all ${
                    statusColorClasses.iconBg
                  } ${isClickable && "group-hover:border-teal-500"}`}
                >
                  {stepStatus === "complete" ? (
                    <CheckCircle className="w-6 h-6 text-green-700" />
                  ) : stepStatus === "locked" ? (
                    <Lock className="w-5 h-5 text-gray-500" />
                  ) : (
                    <span
                      className={`text-xl font-bold ${statusColorClasses.iconText}`}
                    >
                      {index + 1}
                    </span>
                  )}
                </div>
                {/* Text Label */}
                <span className={`mt-2 text-sm ${statusColorClasses.text}`}>
                  {step.name}
                </span>
              </button>

              {/* --- Connecting Line --- */}
              {!isLastStep && (
                <div
                  className={`absolute top-6 left-1/2 w-full -translate-x-1/2 -z-10 h-0.5 ${statusColorClasses.line}`}
                  style={{
                    // This complex calc moves the line to be *between* icons
                    transform: "translateX(calc(50% + 1.5rem))",
                  }}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
