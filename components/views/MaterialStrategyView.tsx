"use client";

import React, { FC } from "react";
import { ProjectPriorities, Material, StrategyType } from "@/types";
import { PrioritySlider } from "@/components/ui/PrioritySlider";
import {
  CheckCircle,
  XCircle,
  Shield,
  DollarSign,
  Leaf,
  Zap,
  WandSparkles,
} from "lucide-react";

interface MaterialStrategyViewProps {
  priorities: ProjectPriorities;
  onChange: (
    section: "priorities",
    key: keyof ProjectPriorities,
    value: number | StrategyType // Allow StrategyType
  ) => void;
  suggestions: (Material & { totalScore: number })[];
}

// Data for the Preset Buttons
const strategyButtons: { name: StrategyType; icon: React.ElementType }[] = [
  { name: "Balanced", icon: Shield },
  { name: "Economical", icon: DollarSign },
  { name: "Eco-Friendly", icon: Leaf },
  { name: "Durable", icon: Zap },
  { name: "Luxury", icon: WandSparkles },
];

/** The "Material Strategy" page component */
export const MaterialStrategyView: FC<MaterialStrategyViewProps> = ({
  priorities,
  onChange,
  suggestions,
}) => {
  return (
    <div
      className="space-y-8 animate-fadeIn"
      style={{ animation: "fadeIn 0.5s ease-out" }}
    >
      <h2 className="text-3xl font-bold text-gray-800">3. Material Strategy</h2>

      {/* --- MCDM/Database Section --- */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          1. Select Your AI Strategy
        </h3>
        <p className="text-gray-600 mb-6">
          Choose a strategy to automatically set the priority sliders. This will
          control the database ranking and instruct the final AI report.
        </p>

        {/* Preset Buttons */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          {strategyButtons.map((strategy) => (
            <button
              key={strategy.name}
              onClick={() =>
                onChange("priorities", "activeStrategy", strategy.name)
              }
              className={`flex flex-col items-center justify-center p-4 border-2 rounded-lg transition-all ${
                priorities.activeStrategy === strategy.name
                  ? "border-teal-600 bg-teal-50 shadow-lg"
                  : "border-gray-300 bg-white hover:bg-gray-50"
              }`}
            >
              <strategy.icon
                className={`w-6 h-6 mb-2 ${
                  priorities.activeStrategy === strategy.name
                    ? "text-teal-700"
                    : "text-gray-500"
                }`}
              />
              <span
                className={`font-medium text-sm ${
                  priorities.activeStrategy === strategy.name
                    ? "text-teal-800"
                    : "text-gray-700"
                }`}
              >
                {strategy.name}
              </span>
            </button>
          ))}
        </div>
        {/* --- END NEW --- */}

        <h3 className="text-xl font-semibold text-gray-800 mb-6 border-t pt-6">
          2. Fine-Tune Priorities (MCDM Weights)
        </h3>
        <p className="text-gray-600 mb-6">
          Or, manually adjust the sliders to create a custom strategy.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          <PrioritySlider
            label="Budget (Cost-Effectiveness)"
            value={priorities.budget}
            onChange={(e) =>
              onChange("priorities", "budget", parseInt(e.target.value, 10))
            }
          />
          <PrioritySlider
            label="Sustainability (Eco-Friendly)"
            value={priorities.sustainability}
            onChange={(e) =>
              onChange(
                "priorities",
                "sustainability",
                parseInt(e.target.value, 10)
              )
            }
          />
          <PrioritySlider
            label="Durability (Lifespan)"
            value={priorities.durability}
            onChange={(e) =>
              onChange("priorities", "durability", parseInt(e.target.value, 10))
            }
          />
          <PrioritySlider
            label="Local Availability"
            value={priorities.localAvailability}
            onChange={(e) =>
              onChange(
                "priorities",
                "localAvailability",
                parseInt(e.target.value, 10)
              )
            }
          />
          <PrioritySlider
            label="Ease of Construction"
            value={priorities.easeOfConstruction}
            onChange={(e) =>
              onChange(
                "priorities",
                "easeOfConstruction",
                parseInt(e.target.value, 10)
              )
            }
          />
        </div>
      </div>
      {/* --- END MCDM Section --- */}

      {/* --- Database Recommendations Table --- */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          3. Top AI Recommendations (from Database)
        </h3>
        <p className="text-gray-600 mb-6">
          Based on your priorities and project filters, here are the top-ranked
          materials from our local database.
          <br />
          Found{" "}
          <span className="font-bold text-teal-700">
            {suggestions.length}
          </span>{" "}
          matching materials.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b text-left text-sm text-gray-500 uppercase">
                <th className="py-3 px-3">Rank</th>
                <th className="py-3 px-3">Material</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">IS Code</th>
                <th className="py-3 px-3">AI Score</th>
                <th className="py-3 px-3">Supplier</th>
              </tr>
            </thead>
            <tbody>
              {suggestions.length > 0 ? (
                suggestions.map((item, index) => (
                  <tr key={item.id} className="border-b hover:bg-gray-50">
                    <td className="py-4 px-3 font-medium text-gray-800 text-center">
                      {index + 1}
                    </td>
                    <td className="py-4 px-3">
                      <div className="font-medium text-teal-700">
                        {item.name}
                      </div>
                      <div
                        className="text-xs text-gray-600 truncate"
                        style={{ maxWidth: "250px" }}
                      >
                        {item.description}
                      </div>
                    </td>
                    <td className="py-4 px-3 text-gray-600">{item.category}</td>
                    <td className="py-4 px-3 text-gray-600">
                      {item.isCodeCompliant ? (
                        <span className="flex items-center text-green-700">
                          <CheckCircle className="w-4 h-4 mr-1.5" />
                          {item.IS_codes}
                        </span>
                      ) : (
                        <span className="flex items-center text-yellow-700">
                          <XCircle className="w-4 h-4 mr-1.5" />
                          {item.IS_codes}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-3 text-lg font-bold text-gray-800">
                      {item.totalScore.toFixed(2)}
                    </td>
                    <td className="py-4 px-3 text-gray-600">{item.supplier}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center text-gray-500 py-8">
                    No materials in the database match your filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
