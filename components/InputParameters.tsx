"use client";

import React, { FC, useState } from "react";
import { ProjectInputs } from "@/types";
import {
  FormSection,
  InputRow,
  TextField,
  SelectField,
  CheckboxField,
} from "@/components/ui/FormComponents";
import {
  Building,
  MapPin,
  Calendar,
  Package,
  Thermometer,
  Zap,
  Droplet,
  Hash,
  Construction,
  BookCheck,
  Shield,
  Target,
  Leaf,
  Banknote,
  Clock,
  Truck,
} from "lucide-react";

interface InputParametersViewProps {
  inputs: ProjectInputs;
  onSave: (inputs: ProjectInputs) => void;
  onChange: (
    section: "inputs",
    key: keyof ProjectInputs,
    value: string | number | boolean
  ) => void;
}

// --- NEW: Define the sections for our index ---
const sections = [
  { id: "section-1", title: "Project Definition", icon: Building },
  {
    id: "section-2",
    title: "Site & Environmental Conditions",
    icon: Thermometer,
  },
  { id: "section-3", title: "Structural & Performance", icon: Construction },
  { id: "section-4", title: "Sustainability & Compliance", icon: Leaf },
  { id: "section-5", title: "Financial & Logistical", icon: Banknote },
];
// --- END NEW ---

/** The "Input Parameters" page component */
export const InputParametersView: FC<InputParametersViewProps> = ({
  inputs,
  onSave,
  onChange,
}) => {
  // Local state to manage form changes before saving
  const [localInputs, setLocalInputs] = useState<ProjectInputs>(inputs);

  const handleChange = (
    key: keyof ProjectInputs,
    value: string | number | boolean
  ) => {
    setLocalInputs((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // This is a new (and temporary) "active section" state for the index
  // A more advanced solution would use an IntersectionObserver
  const [activeSection, setActiveSection] = useState("section-1");

  return (
    // --- UPDATED: New 2-column layout ---
    <div
      className="w-full animate-fadeIn"
      style={{ animation: "fadeIn 0.5s ease-out" }}
    >
      <h2 className="text-3xl font-bold text-gray-800 mb-2">
        1. Input Parameters
      </h2>
      <p className="text-gray-600 text-lg mb-8">
        Provide details about your project to receive AI-driven recommendations.
      </p>

      <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
        {/* --- NEW: Left-hand Sticky Index --- */}
        <nav className="w-full md:w-1/4 lg:w-1/5 md:sticky top-24 self-start">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            On this page
          </h3>
          <ul className="space-y-2">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
                    activeSection === section.id
                      ? "bg-teal-50 text-teal-700 font-medium"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <section.icon className="w-4 h-4 shrink-0" />
                  <span className="text-sm">{section.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {/* --- END NEW: Index --- */}

        {/* --- UPDATED: Form content area --- */}
        <div className="flex-1 space-y-8">
          {/* --- Section 1: Project Definition --- */}
          <FormSection title="Project Definition" id="section-1">
            <InputRow>
              <SelectField
                label="Project Type"
                icon={Building}
                value={localInputs.buildingType}
                onChange={(e) => handleChange("buildingType", e.target.value)}
              >
                <option>Residential Low-Rise</option>
                <option>Residential High-Rise</option>
                <option>Commercial Building</option>
                <option>Industrial Shed</option>
              </SelectField>
              <TextField
                label="Location"
                icon={MapPin}
                type="text"
                value={localInputs.location}
                onChange={(e) => handleChange("location", e.target.value)}
                placeholder="e.g., Thrissur, Kerala"
              />
            </InputRow>
            <InputRow>
              <TextField
                label="Expected Lifespan (Years)"
                icon={Calendar}
                type="number"
                value={localInputs.expectedLifespan}
                onChange={(e) =>
                  handleChange("expectedLifespan", parseInt(e.target.value, 10))
                }
                placeholder="e.g., 50"
              />
            </InputRow>
          </FormSection>

          {/* --- Section 2: Site & Environmental Conditions --- */}
          <FormSection
            title="Site & Environmental Conditions (Per IS Codes)"
            id="section-2"
          >
            <InputRow>
              <SelectField
                label="Climate Zone"
                icon={Thermometer}
                value={localInputs.climateZone}
                onChange={(e) =>
                  handleChange(
                    "climateZone",
                    e.target.value as ProjectInputs["climateZone"]
                  )
                }
              >
                <option>Hot-Humid</option>
                <option>Composite</option>
                <option>Moderate</option>
                <option>Other</option>
              </SelectField>
              <SelectField
                label="IS 456 Exposure Condition"
                icon={Droplet}
                value={localInputs.exposureCondition}
                onChange={(e) =>
                  handleChange(
                    "exposureCondition",
                    e.target.value as ProjectInputs["exposureCondition"]
                  )
                }
              >
                <option>Mild</option>
                <option>Moderate</option>
                <option>Severe</option>
                <option>Very Severe</option>
                <option>Extreme</option>
              </SelectField>
            </InputRow>
            <InputRow>
              <SelectField
                label="IS 1893 Seismic Zone"
                icon={Zap}
                value={localInputs.seismicZone}
                onChange={(e) =>
                  handleChange(
                    "seismicZone",
                    e.target.value as ProjectInputs["seismicZone"]
                  )
                }
              >
                <option>I</option>
                <option>II</option>
                <option>III</option>
                <option>IV</option>
                <option>V</option>
              </SelectField>
              <SelectField
                label="Soil Type"
                icon={Hash}
                value={localInputs.soilType}
                onChange={(e) =>
                  handleChange(
                    "soilType",
                    e.target.value as ProjectInputs["soilType"]
                  )
                }
              >
                <option>Clay</option>
                <option>Silt</option>
                <option>Sand</option>
                <option>Other</option>
              </SelectField>
            </InputRow>
            <InputRow>
              <CheckboxField
                label="Proximity to Saltwater (e.g., Coastal)"
                checked={localInputs.proximityToSaltwater}
                onChange={(e) =>
                  handleChange("proximityToSaltwater", e.target.checked)
                }
              />
              <CheckboxField
                label="High UV Exposure (e.g., High Altitude)"
                checked={localInputs.highUVExposure}
                onChange={(e) =>
                  handleChange("highUVExposure", e.target.checked)
                }
              />
            </InputRow>
          </FormSection>

          {/* --- Section 3: Structural & Performance Requirements --- */}
          <FormSection
            title="Structural & Performance Requirements"
            id="section-3"
          >
            <InputRow>
              <SelectField
                label="Element to Analyze"
                icon={Package}
                value={localInputs.elementToAnalyze}
                onChange={(e) =>
                  handleChange(
                    "elementToAnalyze",
                    e.target.value as ProjectInputs["elementToAnalyze"]
                  )
                }
              >
                <option value="all">All Elements</option>
                <option value="Foundation">Foundation</option>
                <option value="Column">Column</option>
                <option value="Beam">Beam</option>
                <option value="Slab">Slab</option>
                <option value="Wall">Wall (Load-Bearing)</option>
                <option value="Infill">Infill (Non-Load Bearing)</option>
                <option value="Reinforcement">Reinforcement</option>
              </SelectField>
              <TextField
                label="Imposed Load (kN/m²)"
                icon={Hash}
                type="number"
                value={localInputs.imposedLoad}
                onChange={(e) =>
                  handleChange("imposedLoad", parseFloat(e.target.value))
                }
                placeholder="e.g., 2.0"
              />
            </InputRow>
            <InputRow>
              <TextField
                label="Superimposed Dead Load (kN/m²)"
                icon={Hash}
                type="number"
                value={localInputs.superimposedDeadLoad}
                onChange={(e) =>
                  handleChange(
                    "superimposedDeadLoad",
                    parseFloat(e.target.value)
                  )
                }
                placeholder="e.g., 1.0 (for finishes)"
              />
              <TextField
                label="Fire Resistance Rating"
                icon={Shield}
                type="text"
                value={localInputs.fireResistanceRating}
                onChange={(e) =>
                  handleChange("fireResistanceRating", e.target.value)
                }
                placeholder="e.g., 2-hour"
              />
            </InputRow>
            <InputRow>
              <SelectField
                label="Target Concrete Grade"
                icon={Construction}
                value={localInputs.targetConcreteGrade}
                onChange={(e) =>
                  handleChange(
                    "targetConcreteGrade",
                    e.target.value as ProjectInputs["targetConcreteGrade"]
                  )
                }
              >
                <option>M20</option>
                <option>M25</option>
                <option>M30</option>
                <option>M35</option>
                <option>M40+</option>
              </SelectField>
              <SelectField
                label="Target Steel Grade"
                icon={Construction}
                value={localInputs.targetSteelGrade}
                onChange={(e) =>
                  handleChange(
                    "targetSteelGrade",
                    e.target.value as ProjectInputs["targetSteelGrade"]
                  )
                }
              >
                <option>Fe415</option>
                <option>Fe500</option>
                <option>Fe500D</option>
                <option>Fe550</option>
              </SelectField>
            </InputRow>
          </FormSection>

          {/* --- Section 4: Sustainability & Compliance --- */}
          <FormSection title="Sustainability & Compliance" id="section-4">
            <InputRow>
              <SelectField
                label="Compliance Requirement"
                icon={BookCheck}
                value={localInputs.complianceRequirement}
                onChange={(e) =>
                  handleChange(
                    "complianceRequirement",
                    e.target.value as ProjectInputs["complianceRequirement"]
                  )
                }
              >
                <option value="IS_Code_Only">IS Code Compliance Only</option>
                <option value="Allow_GRIHA_IGBC">
                  Allow GRIHA/IGBC Materials
                </option>
                <option value="Allow_Experimental">
                  Allow Experimental Materials
                </option>
              </SelectField>
              <SelectField
                label="Green Building Rating Goal"
                icon={Leaf}
                value={localInputs.greenBuildingRating}
                onChange={(e) =>
                  handleChange(
                    "greenBuildingRating",
                    e.target.value as ProjectInputs["greenBuildingRating"]
                  )
                }
              >
                <option>None</option>
                <option>GRIHA</option>
                <option>LEED</option>
                <option>BREEAM</option>
              </SelectField>
            </InputRow>
            <InputRow>
              <TextField
                label="Target Max Embodied Carbon (kgCO₂e/m³)"
                icon={Target}
                type="number"
                value={localInputs.targetEmbodiedCarbon}
                onChange={(e) =>
                  handleChange(
                    "targetEmbodiedCarbon",
                    parseInt(e.target.value, 10)
                  )
                }
                placeholder="0 = no target"
              />
              <TextField
                label="Target Min Recycled Content (%)"
                icon={Target}
                type="number"
                value={localInputs.targetRecycledContentPercent}
                onChange={(e) =>
                  handleChange(
                    "targetRecycledContentPercent",
                    parseInt(e.target.value, 10)
                  )
                }
                placeholder="0 = no target"
              />
            </InputRow>
          </FormSection>

          {/* --- Section 5: Financial & Logistical Constraints --- */}
          <FormSection
            title="Financial & Logistical Constraints"
            id="section-5"
          >
            <InputRow>
              <TextField
                label="Target Budget (per sq ft)"
                icon={Banknote}
                type="number"
                value={localInputs.targetBudgetPerUnit}
                onChange={(e) =>
                  handleChange(
                    "targetBudgetPerUnit",
                    parseInt(e.target.value, 10)
                  )
                }
                placeholder="0 = no target"
              />
              <TextField
                label="Project Timeline (Months)"
                icon={Clock}
                type="number"
                value={localInputs.projectTimelineMonths}
                onChange={(e) =>
                  handleChange(
                    "projectTimelineMonths",
                    parseInt(e.target.value, 10)
                  )
                }
                placeholder="e.g., 12"
              />
            </InputRow>
            <InputRow>
              <TextField
                label="Supplier Location Preference (km)"
                icon={Truck}
                type="number"
                value={localInputs.supplierLocationPreferenceKm}
                onChange={(e) =>
                  handleChange(
                    "supplierLocationPreferenceKm",
                    parseInt(e.target.value, 10)
                  )
                }
                placeholder="0 = no preference"
              />
            </InputRow>
          </FormSection>

          {/* --- Save Button --- */}
          <div className="flex justify-end pt-4">
            <button
              onClick={() => onSave(localInputs)}
              className="bg-teal-600 text-white px-8 py-3 rounded-lg shadow-md hover:bg-teal-700 transition duration-150 font-medium text-lg"
            >
              Save & Continue to Strategy
            </button>
          </div>
        </div>
        {/* --- END: Form content area --- */}
      </div>
    </div>
  );
};
