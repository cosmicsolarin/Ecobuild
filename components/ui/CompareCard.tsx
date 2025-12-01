import React, { FC, ChangeEvent } from "react";
import { CompareCardProps, Material } from "@/types";

interface CompareRowProps {
  label: string;
  value: number;
  isLowerBetter?: boolean;
}

/** Helper for the CompareCard to show a progress bar */
const CompareRow: FC<CompareRowProps> = ({
  label,
  value,
  isLowerBetter = false,
}) => {
  let barColor = "bg-teal-600"; // Higher is better (default)
  let displayValue = `${value}`;

  if (label.includes("Carbon")) {
    // Special case for Carbon Footprint
    isLowerBetter = true;
    displayValue = `${value} kg`;
    // Simple scale for demo: > 500 is bad, < 100 is good
    if (value > 500) barColor = "bg-red-500";
    else if (value > 100) barColor = "bg-yellow-500";
    else barColor = "bg-green-500";
    value = Math.min(100, 100 - value / 10); // Normalize for bar
  } else {
    // Normal % scale
    displayValue = `${value}%`;
    if (isLowerBetter) {
      if (value > 50) barColor = "bg-red-500";
      else if (value > 25) barColor = "bg-yellow-500";
      else barColor = "bg-green-500";
    } else {
      if (value < 50) barColor = "bg-red-500";
      else if (value < 75) barColor = "bg-yellow-500";
    }
  }

  return (
    <div>
      <div className="flex justify-between text-sm font-medium mb-1">
        <span className="text-gray-700">{label}</span>
        <span className="text-gray-900">{displayValue}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className={`h-2.5 rounded-full ${barColor}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
};

/** Reusable UI component for the comparison page */
export const CompareCard: FC<CompareCardProps> = ({
  material,
  allMaterials,
  setMaterial,
}) => {
  const handleSelect = (e: ChangeEvent<HTMLSelectElement>) => {
    const selectedMat = allMaterials.find(
      (m) => m.id === parseInt(e.target.value, 10)
    );
    if (selectedMat) {
      setMaterial(selectedMat);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg w-full">
      <select
        value={material.id}
        onChange={handleSelect}
        className="w-full text-2xl font-bold text-teal-700 mb-4 pb-2 border-b-2 border-gray-200 focus:outline-none bg-transparent"
      >
        {allMaterials.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>

      <div className="space-y-4">
        <h4 className="text-sm font-semibold text-gray-500 uppercase">
          Eco Performance
        </h4>
        <CompareRow
          label="Carbon Footprint (kgCO₂e/m³)"
          value={material.eco["Carbon Footprint"]}
        />
        <CompareRow
          label="Recyclability (%)"
          value={material.eco["Recyclability (%)"]}
        />

        <h4 className="text-sm font-semibold text-gray-500 uppercase pt-4 border-t">
          Project Factors (Scores)
        </h4>
        <CompareRow label="Durability" value={material.scores.durability} />
        <CompareRow
          label="Cost (Higher=Cheaper)"
          value={material.scores.cost}
        />
        <CompareRow label="Availability" value={material.scores.availability} />

        <h4 className="text-sm font-semibold text-gray-500 uppercase pt-4 border-t">
          Technical Data
        </h4>
        {Object.entries(material.technical).map(([key, value]) => (
          <div key={key} className="flex justify-between items-center text-sm">
            <span className="text-gray-600">{key}</span>
            <span className="font-medium text-gray-800">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
