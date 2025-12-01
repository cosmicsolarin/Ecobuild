import { LucideIcon } from "lucide-react";
import { ChangeEvent, Dispatch, SetStateAction, ReactNode } from "react";

// ==================================================================
// 1. CORE DATA STRUCTURES
// ==================================================================

export interface ProjectQuantities {
  con_foundations_m3: number;
  con_columns_m3: number;
  con_beams_m3: number;
  con_slabs_m3: number;
  steel_reinforcement_kg: number;
  masonry_walls_m3: number;
  masonry_infill_m3: number;
}

export type StrategyType =
  | "Balanced"
  | "Economical"
  | "Eco-Friendly"
  | "Durable"
  | "Luxury";

export type MaterialStructuralRole =
  | "Foundation"
  | "Column"
  | "Beam"
  | "Slab"
  | "Wall"
  | "Infill"
  | "Reinforcement";

export type ExposureCondition =
  | "Mild"
  | "Moderate"
  | "Severe"
  | "Very Severe"
  | "Extreme";

export type SeismicZone = "I" | "II" | "III" | "IV" | "V";

export type ConcreteGrade = "M20" | "M25" | "M30" | "M35" | "M40" | "M40+";

export type SteelGrade = "Fe415" | "Fe500" | "Fe500D" | "Fe550";

export interface MaterialScore {
  sustainability: number;
  durability: number;
  cost: number;
  availability: number;
  easeOfConstruction: number;
}

export interface MaterialTechnical {
  [key: string]: string;
}

export interface MaterialEco {
  "Carbon Footprint": number;
  "Recyclability (%)": number;
}

export interface Material {
  id: number;
  name: string;
  category: "Substructure" | "Superstructure" | "General";
  description: string;
  scores: MaterialScore;
  isCodeCompliant: boolean;
  IS_codes: string;
  technical: MaterialTechnical;
  supplier: string;
  eco: MaterialEco;
  structuralRole: MaterialStructuralRole[];
  minExposure: ExposureCondition;
  minSeismicZone: SeismicZone;
  steelGrade: SteelGrade[];
  unitCost: number;
  unit: "m³" | "kg" | "m²" | "item";
}

export interface Subproject {
  name: string;
  status: "Completed" | "In Progress" | "Not Started";
  progress: number;
}

export interface PipelineStatus {
  inputs: "pending" | "complete";
  quantities: "pending" | "complete";
}

export interface ProjectInputs {
  // Section 1
  buildingType: string;
  location: string;
  expectedLifespan: number;
  latlon: { lat: number; lon: number } | null;

  // Section 2
  climateZone: "Hot-Humid" | "Composite" | "Moderate" | "Other";
  exposureCondition: ExposureCondition;
  seismicZone: SeismicZone;
  soilType: "Clay" | "Silt" | "Sand" | "Other";
  proximityToSaltwater: boolean;
  highUVExposure: boolean;

  // Section 3
  elementToAnalyze:
    | "all"
    | "Foundation"
    | "Column"
    | "Beam"
    | "Slab"
    | "Wall"
    | "Infill"
    | "Reinforcement";
  imposedLoad: number;
  superimposedDeadLoad: number;
  targetConcreteGrade: ConcreteGrade;
  targetSteelGrade: SteelGrade;
  fireResistanceRating: string;
  insulationRValue: number;

  // Section 4
  complianceRequirement:
    | "IS_Code_Only"
    | "Allow_GRIHA_IGBC"
    | "Allow_Experimental";
  greenBuildingRating: "None" | "LEED" | "GRIHA" | "BREEAM";
  targetEmbodiedCarbon: number;
  targetRecycledContentPercent: number;

  // Section 5
  targetBudgetPerUnit: number;
  projectTimelineMonths: number;
  supplierLocationPreferenceKm: number;
}

export interface ProjectPriorities {
  activeStrategy: StrategyType;
  budget: number;
  sustainability: number;
  durability: number;
  localAvailability: number;
  easeOfConstruction: number;
}

/**
 * --- UPDATED ---
 * The main Project data structure now holds the AI summary.
 */
export interface Project {
  id: string;
  projectName: string;
  totalArea: number;
  estimatedCost: number;
  status: number;
  subprojects: Subproject[];
  inputs: ProjectInputs;
  quantities: ProjectQuantities;
  priorities: ProjectPriorities;
  pipelineStatus: PipelineStatus;

  // --- NEW: To store the generated AI report ---
  aiSummary: string;
  aiSources: { uri: string; title: string }[];
}

/**
 * Defines all possible pages/views in the application.
 */
export type Page =
  | "PROJECT_SELECTION"
  | "UPLOAD_CAD"
  | "DASHBOARD"
  | "INPUT_PARAMETERS"
  | "QUANTITY_TAKEOFF"
  | "STRATEGY"
  | "COMPARE"
  | "REPORT"
  | "SETTINGS";

// ==================================================================
// 2. COMPONENT PROP TYPES
// ==================================================================

// (All prop types are correct and unchanged)
// --- For FormComponents.tsx ---
interface FormFieldProps {
  label: string;
  icon: LucideIcon;
  value: string | number;
}
export interface TextFieldProps extends FormFieldProps {
  type?: "text" | "number" | "email";
  placeholder: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}
export interface SelectFieldProps extends FormFieldProps {
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  children: ReactNode;
  disabled?: boolean;
}
export interface CheckboxFieldProps {
  label: string;
  checked: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}
// --- For PrioritySlider.tsx ---
export interface PrioritySliderProps {
  label: string;
  value: number;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}
// --- For DashboardUI.tsx ---
export interface InfoCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
}
export interface StatusBadgeProps {
  status: "Completed" | "In Progress" | "Not Started";
}
// --- For CompareCard.tsx ---
export interface CompareCardProps {
  material: Material;
  allMaterials: Material[];
  setMaterial: Dispatch<SetStateAction<Material | undefined>>;
}
