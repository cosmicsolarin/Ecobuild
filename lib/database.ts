import { Material } from "@/types";

/**
 * Mock Database of materials, now with "smart" engineering properties
 * --- UPDATED: Added 'unitCost' and 'unit' to all materials ---
 */
export const mockMaterialDatabase: Material[] = [
  // --- 1. STANDARD, ECONOMICAL MATERIALS ---
  {
    id: 1,
    name: "Standard Concrete (M25)",
    category: "General",
    description:
      "Conventional OPC-based M25 concrete. Most common & economical.",
    scores: {
      sustainability: 20,
      durability: 60,
      cost: 90, // High score = low cost
      availability: 95,
      easeOfConstruction: 90,
    },
    isCodeCompliant: true,
    IS_codes: "IS 456:2000",
    technical: {
      "Compressive Strength (MPa)": "25",
    },
    eco: {
      "Carbon Footprint": 450, // High
      "Recyclability (%)": 10,
    },
    supplier: "Local RMC Plant",
    unitCost: 4800, // ₹/m³
    unit: "m³",
    structuralRole: ["Foundation", "Column", "Beam", "Slab"],
    minExposure: "Mild",
    minSeismicZone: "I",
    steelGrade: [],
  },
  {
    id: 2,
    name: "Standard TMT Steel (Fe500)",
    category: "General",
    description: "Standard, hot-rolled TMT rebar. Most common rebar.",
    scores: {
      sustainability: 30,
      durability: 80,
      cost: 80,
      availability: 95,
      easeOfConstruction: 85,
    },
    isCodeCompliant: true,
    IS_codes: "IS 1786",
    technical: {
      "Yield Strength (MPa)": "500",
      "Elongation (%)": "12",
    },
    eco: {
      "Carbon Footprint": 1800,
      "Recyclability (%)": 90,
    },
    supplier: "Generic Steel Ltd.",
    unitCost: 65, // ₹/kg
    unit: "kg",
    structuralRole: ["Reinforcement"],
    minExposure: "Mild",
    minSeismicZone: "I",
    steelGrade: ["Fe500"],
  },
  {
    id: 3,
    name: "Solid Concrete Blocks",
    category: "Superstructure",
    description: "Standard, economical concrete masonry units (CMU).",
    scores: {
      sustainability: 25,
      durability: 70,
      cost: 85,
      availability: 90,
      easeOfConstruction: 80,
    },
    isCodeCompliant: true,
    IS_codes: "IS 2185",
    technical: {
      "Compressive Strength (MPa)": "5-10",
    },
    eco: {
      "Carbon Footprint": 150,
      "Recyclability (%)": 10,
    },
    supplier: "Local Block Makers",
    unitCost: 3800, // ₹/m³
    unit: "m³",
    structuralRole: ["Wall", "Infill"], // Can be load-bearing
    minExposure: "Mild",
    minSeismicZone: "I",
    steelGrade: [],
  },

  // --- 2. SUSTAINABLE & SPECIALIZED MATERIALS ---
  {
    id: 4,
    name: "Eco-Concrete (M30, 30% Fly Ash)",
    category: "General",
    description: "Concrete mix substituting 30% of cement with fly ash.",
    scores: {
      sustainability: 80,
      durability: 75,
      cost: 70,
      availability: 75,
      easeOfConstruction: 85,
    },
    isCodeCompliant: true,
    IS_codes: "IS 456, IS 3812 (Fly Ash)",
    technical: {
      "Compressive Strength (MPa)": "30",
    },
    eco: {
      "Carbon Footprint": 300, // Lower
      "Recyclability (%)": 10,
    },
    supplier: "EcoSolutions Ltd.",
    unitCost: 5200, // ₹/m³
    unit: "m³",
    structuralRole: ["Foundation", "Column", "Beam", "Slab"],
    minExposure: "Moderate",
    minSeismicZone: "I",
    steelGrade: [],
  },
  {
    id: 5,
    name: "Ductile TMT Steel (Fe500D)",
    category: "General",
    description: "High-ductility TMT rebar, ideal for seismic zones.",
    scores: {
      sustainability: 40,
      durability: 90,
      cost: 75,
      availability: 80,
      easeOfConstruction: 85,
    },
    isCodeCompliant: true,
    IS_codes: "IS 1786",
    technical: {
      "Yield Strength (MPa)": "500",
      "Elongation (%)": "16",
    },
    eco: {
      "Carbon Footprint": 1800,
      "Recyclability (%)": 90,
    },
    supplier: "Tata Steel / JSW",
    unitCost: 68, // ₹/kg
    unit: "kg",
    structuralRole: ["Reinforcement"],
    minExposure: "Mild",
    minSeismicZone: "III",
    steelGrade: ["Fe500D"],
  },
  {
    id: 6,
    name: "AAC Blocks",
    category: "Superstructure",
    description:
      "Autoclaved Aerated Concrete. Lightweight, excellent insulation.",
    scores: {
      sustainability: 75,
      durability: 65,
      cost: 70,
      availability: 80,
      easeOfConstruction: 75,
    },
    isCodeCompliant: true,
    IS_codes: "IS 2185 (Part 3)",
    technical: {
      "Compressive Strength (MPa)": "3-5",
    },
    eco: {
      "Carbon Footprint": 100, // Low
      "Recyclability (%)": 20,
    },
    supplier: "Siporex / Biltech",
    unitCost: 4200, // ₹/m³
    unit: "m³",
    structuralRole: ["Infill"], // <-- Not load-bearing
    minExposure: "Mild",
    minSeismicZone: "I",
    steelGrade: [],
  },
  {
    id: 7,
    name: "Laterite Blocks (Kerala)",
    category: "General",
    description: "Locally quarried cut stone. Economical and eco-friendly.",
    scores: {
      sustainability: 90,
      durability: 70,
      cost: 95,
      availability: 95,
      easeOfConstruction: 70,
    },
    isCodeCompliant: true,
    IS_codes: "IS 1725 (Soil Blocks)",
    technical: {
      "Compressive Strength (MPa)": "2-5",
    },
    eco: {
      "Carbon Footprint": 50, // Very low
      "Recyclability (%)": 100,
    },
    supplier: "Kerala Laterite Quarry",
    unitCost: 3200, // ₹/m³
    unit: "m³",
    structuralRole: ["Wall", "Infill", "Foundation"],
    minExposure: "Mild",
    minSeismicZone: "I",
    steelGrade: [],
  },
  {
    id: 8,
    name: "High-Strength Concrete (M40)",
    category: "General",
    description: "High-performance M40 concrete for demanding applications.",
    scores: {
      sustainability: 15,
      durability: 90,
      cost: 60,
      availability: 70,
      easeOfConstruction: 80,
    },
    isCodeCompliant: true,
    IS_codes: "IS 456:2000",
    technical: {
      "Compressive Strength (MPa)": "40",
    },
    eco: {
      "Carbon Footprint": 500, // Very High
      "Recyclability (%)": 10,
    },
    supplier: "L&T Concrete",
    unitCost: 5800, // ₹/m³
    unit: "m³",
    structuralRole: ["Foundation", "Column", "Beam"],
    minExposure: "Severe",
    minSeismicZone: "I",
    steelGrade: [],
  },
  {
    id: 9,
    name: "Cross-Laminated Timber (CLT)",
    category: "Superstructure",
    description: "Engineered wood panel system. Carbon negative.",
    scores: {
      sustainability: 90,
      durability: 75,
      cost: 30, // Very high cost
      availability: 20, // Low availability
      easeOfConstruction: 80,
    },
    isCodeCompliant: true,
    IS_codes: "IS 1734 (Wood), NBC",
    technical: {
      "Bending Strength (MPa)": "24-40",
    },
    eco: {
      "Carbon Footprint": -50, // Carbon Negative
      "Recyclability (%)": 85,
    },
    supplier: "Imported Timber Co.",
    unitCost: 65000, // ₹/m³
    unit: "m³",
    structuralRole: ["Wall", "Slab", "Beam"],
    minExposure: "Mild",
    minSeismicZone: "I",
    steelGrade: [],
  },
  {
    id: 10,
    name: "Corrosion-Resistant Steel (Fe500D-CR)",
    category: "General",
    description: "Ductile steel with corrosion-resistant alloys.",
    scores: {
      sustainability: 35,
      durability: 95,
      cost: 60,
      availability: 60,
      easeOfConstruction: 85,
    },
    isCodeCompliant: true,
    IS_codes: "IS 1786",
    technical: {
      "Yield Strength (MPa)": "500",
      "Elongation (%)": "16",
    },
    eco: {
      "Carbon Footprint": 1900,
      "Recyclability (%)": 90,
    },
    supplier: "Tata Steel / JSW",
    unitCost: 72, // ₹/kg
    unit: "kg",
    structuralRole: ["Reinforcement"],
    minExposure: "Severe",
    minSeismicZone: "III",
    steelGrade: ["Fe500D"],
  },
];
