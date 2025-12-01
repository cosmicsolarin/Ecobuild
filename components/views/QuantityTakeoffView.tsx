"use client";

import React, { FC, useState, useMemo, ChangeEvent } from "react";
import { Project, ProjectInputs, ProjectQuantities } from "@/types";
import {
  FormSection,
  InputRow,
  TextField,
} from "@/components/ui/FormComponents";
import { Cuboid, Hash, Building, TrendingUp } from "lucide-react";
import numeral from "numeral";

interface QuantityTakeoffViewProps {
  inputs: ProjectInputs;
  quantities: ProjectQuantities;
  totalAreaSqFt: number; // For reference
  onSave: (quantities: ProjectQuantities) => void;
  // Handler to update the quantities state
  onChange: (
    section: "quantities",
    key: keyof ProjectQuantities,
    value: number
  ) => void;
}

/**
 * Helper to format numbers with commas
 */
const format = (num: number) => numeral(num).format("0,0.00");

// --- NEW: Safety net for default quantities ---
const defaultQuantities: ProjectQuantities = {
  con_foundations_m3: 0,
  con_columns_m3: 0,
  con_beams_m3: 0,
  con_slabs_m3: 0,
  steel_reinforcement_kg: 0,
  masonry_walls_m3: 0,
  masonry_infill_m3: 0,
};
// --- END NEW ---

/** The "Quantity Takeoff" page component */
export const QuantityTakeoffView: FC<QuantityTakeoffViewProps> = ({
  inputs,
  quantities = defaultQuantities, // <-- UPDATED with default value
  totalAreaSqFt,
  onSave,
  onChange,
}) => {
  // --- 1. Local State for calculated values & temporary inputs ---
  const [slabThickness, setSlabThickness] = useState(150); // default 150mm
  const [steelRatio, setSteelRatio] = useState(80); // default 80 kg/m³
  const [wallRatio, setWallRatio] = useState(0.4); // default 0.4 m³/m² of floor area

  // --- 2. Derived Calculations (The "Magic") ---
  const totalAreaM2 = totalAreaSqFt / 10.7639; // Convert to m²

  // We use the *user-entered* slab quantity if they typed one, otherwise we calculate it
  const calculatedSlabVolume = totalAreaM2 * (slabThickness / 1000);
  const finalSlabVolume =
    quantities.con_slabs_m3 > 0
      ? quantities.con_slabs_m3
      : calculatedSlabVolume;

  const totalConcreteVolume =
    quantities.con_foundations_m3 +
    quantities.con_columns_m3 +
    quantities.con_beams_m3 +
    finalSlabVolume;

  // Use override if provided, else calculate
  const calculatedSteelWeight = totalConcreteVolume * steelRatio;
  const finalSteelWeight =
    quantities.steel_reinforcement_kg > 0
      ? quantities.steel_reinforcement_kg
      : calculatedSteelWeight;

  // Use override if provided, else calculate
  const calculatedWallVolume = totalAreaM2 * wallRatio;
  const finalMasonryVolume =
    quantities.masonry_walls_m3 + quantities.masonry_infill_m3;
  const finalTotalMasonry =
    finalMasonryVolume > 0 ? finalMasonryVolume : calculatedWallVolume;

  // --- 3. Handlers ---
  const handleChange = (key: keyof ProjectQuantities, value: string) => {
    onChange("quantities", key, parseFloat(value) || 0);
  };

  const handleSaveClick = () => {
    // Before saving, update the quantities object with the calculated values
    const finalQuantities: ProjectQuantities = {
      ...quantities,
      con_slabs_m3: finalSlabVolume,
      steel_reinforcement_kg: finalSteelWeight,
      // Use calculated wall volume only if user left *both* fields blank
      masonry_walls_m3:
        quantities.masonry_walls_m3 > 0
          ? quantities.masonry_walls_m3
          : finalMasonryVolume > 0
          ? 0
          : calculatedWallVolume,
      masonry_infill_m3: quantities.masonry_infill_m3,
    };
    onSave(finalQuantities);
  };

  return (
    <div
      className="w-full animate-fadeIn"
      style={{ animation: "fadeIn 0.5s ease-out" }}
    >
      <h2 className="text-3xl font-bold text-gray-800 mb-2">
        3. Quantity Takeoff (QTO)
      </h2>
      <p className="text-gray-600 text-lg mb-8">
        Provide estimated quantities for your project. This will be used to
        generate a cost estimate.
      </p>

      <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
        {/* --- Form Area --- */}
        <div className="flex-1 space-y-8">
          <FormSection title="1. Concrete Quantities (m³)" id="concrete-qto">
            <p className="text-sm text-gray-600 -mt-4 mb-4">
              Enter your manual takeoff values, or use the "Slab Thickness"
              calculator for a simple estimate.
            </p>
            <InputRow>
              <TextField
                label="Foundations (m³)"
                icon={Cuboid}
                type="number"
                value={quantities.con_foundations_m3}
                onChange={(e) =>
                  handleChange("con_foundations_m3", e.target.value)
                }
                placeholder="e.g., 50"
              />
              <TextField
                label="Columns (m³)"
                icon={Cuboid}
                type="number"
                value={quantities.con_columns_m3}
                onChange={(e) => handleChange("con_columns_m3", e.target.value)}
                placeholder="e.g., 25"
              />
            </InputRow>
            <InputRow>
              <TextField
                label="Beams (m³)"
                icon={Cuboid}
                type="number"
                value={quantities.con_beams_m3}
                onChange={(e) => handleChange("con_beams_m3", e.target.value)}
                placeholder="e.g., 40"
              />
              <TextField
                label="Slabs (m³) - (Override)"
                icon={Cuboid}
                type="number"
                value={quantities.con_slabs_m3}
                onChange={(e) => handleChange("con_slabs_m3", e.target.value)}
                placeholder="0 = auto-calculate"
              />
            </InputRow>
            <TextField
              label="Slab Thickness (mm) - for auto-calculation"
              icon={Building}
              type="number"
              value={slabThickness}
              onChange={(e) =>
                setSlabThickness(parseFloat(e.target.value) || 0)
              }
              placeholder="e.g., 150"
              disabled={quantities.con_slabs_m3 > 0} // Disable if user overrides
            />
          </FormSection>

          <FormSection title="2. Steel Reinforcement (kg)" id="steel-qto">
            <InputRow>
              <TextField
                label="Assumed Steel Ratio (kg/m³)"
                icon={TrendingUp}
                type="number"
                value={steelRatio}
                onChange={(e) => setSteelRatio(parseFloat(e.target.value) || 0)}
                placeholder="e.g., 80"
                disabled={quantities.steel_reinforcement_kg > 0}
              />
              <TextField
                label="Override Total Steel (kg)"
                icon={Hash}
                type="number"
                value={quantities.steel_reinforcement_kg}
                onChange={(e) =>
                  handleChange("steel_reinforcement_kg", e.target.value)
                }
                placeholder="Leave 0 to auto-calculate"
              />
            </InputRow>
            <p className="text-sm text-gray-600">
              * Auto-calculated steel is based on the Total Concrete Volume.
            </p>
          </FormSection>

          <FormSection title="3. Masonry Quantities (m³)" id="masonry-qto">
            <InputRow>
              <TextField
                label="Load-Bearing Walls (m³)"
                icon={Cuboid}
                type="number"
                value={quantities.masonry_walls_m3}
                onChange={(e) =>
                  handleChange("masonry_walls_m3", e.target.value)
                }
                placeholder="e.g., 90"
              />
              <TextField
                label="Infill / Partition Walls (m³)"
                icon={Cuboid}
                type="number"
                value={quantities.masonry_infill_m3}
                onChange={(e) =>
                  handleChange("masonry_infill_m3", e.target.value)
                }
                placeholder="e.g., 70"
              />
            </InputRow>
            <TextField
              label="Wall Area Ratio (m³/m²) - for auto-calculation"
              icon={Building}
              type="number"
              value={wallRatio}
              onChange={(e) => setWallRatio(parseFloat(e.target.value) || 0)}
              placeholder="e.g., 0.4"
              disabled={finalMasonryVolume > 0}
            />
            <p className="text-sm text-gray-600 mt-2">
              * You can enter a detailed takeoff, or use the auto-calculator for
              a simple estimate.
            </p>
          </FormSection>
        </div>

        {/* --- Sticky Summary Card --- */}
        <div className="w-full md:w-1D3 lg:w-1/3 md:sticky top-24 self-start">
          <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
            <h3 className="text-xl font-semibold text-gray-800 border-b pb-3">
              Calculated Totals
            </h3>

            <div className="text-sm">
              <p className="text-gray-500">Total Project Area</p>
              <p className="text-lg font-bold text-gray-800">
                {format(totalAreaSqFt)} sq ft
                <span className="text-sm font-normal text-gray-600">
                  {" "}
                  (~{format(totalAreaM2)} m²)
                </span>
              </p>
            </div>

            <div className="text-sm">
              <p className="text-gray-500">Slab Concrete (Final)</p>
              <p className="text-lg font-bold text-gray-800">
                {format(finalSlabVolume)} m³
                {quantities.con_slabs_m3 > 0 && (
                  <span className="text-xs text-teal-600 ml-2">(Override)</span>
                )}
              </p>
            </div>

            <div className="text-sm border-t pt-4">
              <p className="text-gray-500 font-semibold">
                Total Concrete (All)
              </p>
              <p className="text-2xl font-bold text-teal-700">
                {format(totalConcreteVolume)} m³
              </p>
            </div>

            <div className="text-sm border-t pt-4">
              <p className="text-gray-500 font-semibold">Total Steel (Final)</p>
              <p className="text-2xl font-bold text-teal-700">
                {format(finalSteelWeight)} kg
                {quantities.steel_reinforcement_kg > 0 && (
                  <span className="text-xs text-teal-600 ml-2">(Override)</span>
                )}
              </p>
            </div>

            <div className="text-sm border-t pt-4">
              <p className="text-gray-500 font-semibold">
                Total Masonry (Final)
              </p>
              <p className="text-2xl font-bold text-teal-700">
                {format(finalTotalMasonry)} m³
                {finalMasonryVolume > 0 && (
                  <span className="text-xs text-teal-600 ml-2">(Override)</span>
                )}
              </p>
            </div>

            <button
              onClick={handleSaveClick}
              className="w-full bg-teal-600 text-white px-8 py-3 rounded-lg shadow-md hover:bg-teal-700 transition duration-150 font-medium text-lg"
            >
              Save & Continue to Strategy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
