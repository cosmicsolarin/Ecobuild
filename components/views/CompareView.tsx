import React, { FC, useState, Dispatch, SetStateAction } from "react";
import { Material } from "@/types";
import { CompareCard } from "@/components/ui/CompareCard";

interface CompareViewProps {
  material1: Material | undefined;
  material2: Material | undefined;
  setMaterial1: Dispatch<SetStateAction<Material | undefined>>;
  setMaterial2: Dispatch<SetStateAction<Material | undefined>>;
  allMaterials: Material[];
}

/** The "Compare Materials" page component */
export const CompareView: FC<CompareViewProps> = ({
  material1,
  material2,
  setMaterial1,
  setMaterial2,
  allMaterials,
}) => (
  <div
    className="space-y-6 animate-fadeIn"
    style={{ animation: "fadeIn 0.5s ease-out" }}
  >
    <h2 className="text-3xl font-bold text-gray-800">3. Compare Materials</h2>
    <p className="text-gray-600 text-lg">
      Select two materials for a side-by-side analysis of their key performance
      metrics.
    </p>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
      {material1 && (
        <CompareCard
          material={material1}
          allMaterials={allMaterials}
          setMaterial={setMaterial1}
        />
      )}
      {material2 && (
        <CompareCard
          material={material2}
          allMaterials={allMaterials}
          setMaterial={setMaterial2}
        />
      )}
    </div>
  </div>
);
