import {
  Material,
  ProjectPriorities,
  ProjectInputs,
  SteelGrade,
  Project, // <-- Import Project
  MaterialStructuralRole, // <-- Import Role
} from "@/types";
import numeral from "numeral"; // <-- Import numeral

// ==================================================================
// --- 1. ENGINEERING MAPPING TABLES (Unchanged) ---
// ==================================================================
const EXPOSURE_ORDER: { [key in ProjectInputs["exposureCondition"]]: number } =
  {
    Mild: 1,
    Moderate: 2,
    Severe: 3,
    "Very Severe": 4,
    Extreme: 5,
  };
const SEISMIC_ORDER: { [key in ProjectInputs["seismicZone"]]: number } = {
  I: 1,
  II: 2,
  III: 3,
  IV: 4,
  V: 5,
};
const MIN_GRADE_FOR_EXPOSURE: {
  [key in ProjectInputs["exposureCondition"]]: number;
} = {
  Mild: 20,
  Moderate: 25,
  Severe: 30,
  "Very Severe": 35,
  Extreme: 40,
};
const STEEL_GRADE_ORDER: { [key in SteelGrade]: number } = {
  Fe415: 415,
  Fe500: 500,
  Fe500D: 500,
  Fe550: 550,
};

// ==================================================================
// --- 2. THE "SMART" FILTERING ENGINE (Unchanged) ---
// ==================================================================
export const filterMaterials = (
  materials: Material[],
  projectFilters: ProjectInputs
): Material[] => {
  const minRequiredGrade =
    MIN_GRADE_FOR_EXPOSURE[projectFilters.exposureCondition];
  const requiredExposure = EXPOSURE_ORDER[projectFilters.exposureCondition];
  const requiredSeismic = SEISMIC_ORDER[projectFilters.seismicZone];
  const element = projectFilters.elementToAnalyze;

  return materials.filter((material) => {
    // Rule A: Compliance
    if (
      projectFilters.complianceRequirement === "IS_Code_Only" &&
      !material.isCodeCompliant
    ) {
      return false;
    }
    if (projectFilters.complianceRequirement === "Allow_GRIHA_IGBC") {
      if (!material.isCodeCompliant && !material.IS_codes.includes("GRIHA")) {
        return false;
      }
    }
    // Rule B: Element & Role
    if (element !== "all") {
      if (!material.structuralRole.includes(element)) {
        return false;
      }
    }
    // Rule C: Durability & Exposure
    const materialMinExposure = EXPOSURE_ORDER[material.minExposure];
    if (materialMinExposure < requiredExposure) {
      return false;
    }
    // Rule D: Concrete Grade
    if (
      material.structuralRole.includes("Column") ||
      material.structuralRole.includes("Beam") ||
      material.structuralRole.includes("Slab") ||
      material.structuralRole.includes("Foundation")
    ) {
      const materialGrade = parseInt(
        material.technical["Compressive Strength (MPa)"] || "0"
      );
      if (materialGrade < minRequiredGrade) {
        return false;
      }
      const userTargetGrade = parseInt(
        projectFilters.targetConcreteGrade.replace("M", "").replace("+", "")
      );
      if (materialGrade < userTargetGrade) {
        return false;
      }
    }
    // Rule E: Seismic & Steel
    if (material.structuralRole.includes("Reinforcement")) {
      const materialMinSeismic = SEISMIC_ORDER[material.minSeismicZone];
      if (materialMinSeismic < requiredSeismic) {
        return false;
      }
      const userTargetGradeValue =
        STEEL_GRADE_ORDER[projectFilters.targetSteelGrade];
      let materialMaxGrade = 0;
      for (const grade of material.steelGrade) {
        if (STEEL_GRADE_ORDER[grade] > materialMaxGrade) {
          materialMaxGrade = STEEL_GRADE_ORDER[grade];
        }
      }
      if (materialMaxGrade < userTargetGradeValue) {
        return false;
      }
    }
    // Rule F: Sustainability Targets
    const targetCarbon = projectFilters.targetEmbodiedCarbon;
    if (targetCarbon > 0 && material.eco["Carbon Footprint"] > targetCarbon) {
      return false;
    }
    const targetRecycled = projectFilters.targetRecycledContentPercent;
    if (
      targetRecycled > 0 &&
      material.eco["Recyclability (%)"] < targetRecycled
    ) {
      return false;
    }
    return true;
  });
};

// ==================================================================
// --- 3. THE SCORING ENGINE (Unchanged) ---
// ==================================================================
export const calculateScores = (
  materials: Material[],
  priorities: ProjectPriorities,
  projectFilters: ProjectInputs
): (Material & { totalScore: number })[] => {
  const filteredMaterials = filterMaterials(materials, projectFilters);
  const { activeStrategy, ...numericPriorities } = priorities;
  const totalPriority = Object.values(numericPriorities).reduce(
    (a, b) => a + b,
    0
  );

  if (totalPriority === 0) {
    return filteredMaterials.map((m) => ({ ...m, totalScore: 0 }));
  }

  const weights = {
    sustainability: (priorities.sustainability || 0) / totalPriority,
    durability: (priorities.durability || 0) / totalPriority,
    cost: (priorities.budget || 0) / totalPriority,
    availability: (priorities.localAvailability || 0) / totalPriority,
    easeOfConstruction: (priorities.easeOfConstruction || 0) / totalPriority,
  };

  const scoredMaterials = filteredMaterials.map((material) => {
    let totalScore = 0;
    totalScore += material.scores.sustainability * weights.sustainability;
    totalScore += material.scores.durability * weights.durability;
    totalScore += material.scores.cost * weights.cost;
    totalScore += material.scores.availability * weights.availability;
    totalScore +=
      material.scores.easeOfConstruction * weights.easeOfConstruction;
    return {
      ...material,
      totalScore: totalScore / 100,
    };
  });

  return scoredMaterials.sort((a, b) => b.totalScore - a.totalScore);
};

// ==================================================================
// --- 4. "SMART" BOQ Generation Logic (NOW EXPORTED) ---
// ==================================================================

/**
 * --- UPDATED: Now exported ---
 * This function now runs its own filtering and ranking to find
 * the absolute best material for each *job*, matching the user's strategy.
 */
export const generateBOQ = (
  // --- END UPDATE ---
  project: Project,
  allMaterials: Material[]
) => {
  const { quantities, inputs, priorities } = project;

  const getBestMaterialForRole = (
    role: MaterialStructuralRole
  ): Material | undefined => {
    const specificInputs = {
      ...inputs,
      elementToAnalyze: role,
    };
    const validMaterials = filterMaterials(allMaterials, specificInputs);
    const rankedMaterials = calculateScores(
      validMaterials,
      priorities,
      specificInputs
    );
    return rankedMaterials[0];
  };

  const concreteMat = getBestMaterialForRole("Foundation");
  const steelMat = getBestMaterialForRole("Reinforcement");
  const wallMat = getBestMaterialForRole("Wall");
  const infillMat = getBestMaterialForRole("Infill");

  const totalConcreteVol =
    quantities.con_foundations_m3 +
    quantities.con_columns_m3 +
    quantities.con_beams_m3 +
    quantities.con_slabs_m3;

  const boqItems = [];

  if (concreteMat && totalConcreteVol > 0) {
    boqItems.push({
      item: "Structural Concrete",
      material: concreteMat.name,
      quantity: totalConcreteVol,
      unit: concreteMat.unit,
      rate: concreteMat.unitCost,
      total: totalConcreteVol * concreteMat.unitCost,
    });
  }

  if (steelMat && quantities.steel_reinforcement_kg > 0) {
    boqItems.push({
      item: "Steel Reinforcement",
      material: steelMat.name,
      quantity: quantities.steel_reinforcement_kg,
      unit: steelMat.unit,
      rate: steelMat.unitCost,
      total: quantities.steel_reinforcement_kg * steelMat.unitCost,
    });
  }

  if (wallMat && quantities.masonry_walls_m3 > 0) {
    boqItems.push({
      item: "Load-Bearing Masonry",
      material: wallMat.name,
      quantity: quantities.masonry_walls_m3,
      unit: wallMat.unit,
      rate: wallMat.unitCost,
      total: quantities.masonry_walls_m3 * wallMat.unitCost,
    });
  }

  const finalInfillMat = infillMat || wallMat;
  if (finalInfillMat && quantities.masonry_infill_m3 > 0) {
    boqItems.push({
      item: "Infill Masonry",
      material: finalInfillMat.name,
      quantity: quantities.masonry_infill_m3,
      unit: finalInfillMat.unit,
      rate: finalInfillMat.unitCost,
      total: quantities.masonry_infill_m3 * finalInfillMat.unitCost,
    });
  }

  const totalCost = boqItems.reduce((acc, item) => acc + item.total, 0);

  return { boqItems, totalCost };
};
