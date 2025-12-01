"use client";

import React, { useState, useMemo, FC, useEffect } from "react";

// Import Types
import {
  Project,
  Page,
  Material,
  ProjectInputs,
  StrategyType,
  ProjectPriorities,
  ProjectQuantities,
} from "@/types";

// Import Data and Logic
import { mockMaterialDatabase } from "@/lib/database";
import { calculateScores, generateBOQ } from "@/lib/engine";

// Import Main Layout
import { Sidebar } from "@/components/Sidebar";
import { Stepper } from "@/components/ui/Stepper";

// Import Page Views
import { DashboardView } from "@/components/views/DashboardView";
import { InputParametersView } from "@/components/InputParameters";
import { QuantityTakeoffView } from "@/components/views/QuantityTakeoffView";
import { MaterialStrategyView } from "@/components/views/MaterialStrategyView";
import { CompareView } from "@/components/views/CompareView";
import { ReportView } from "@/components/views/ReportView";
import { NewProjectView } from "@/components/NewProject";
import { UploadCADView } from "@/components/views/UploadCADView";
import { SettingsView } from "@/components/views/SettingsView";

const STRATEGY_PRESETS: Record<
  StrategyType,
  Omit<ProjectPriorities, "activeStrategy">
> = {
  Balanced: {
    budget: 50,
    sustainability: 50,
    durability: 50,
    localAvailability: 50,
    easeOfConstruction: 50,
  },
  Economical: {
    budget: 100,
    sustainability: 10,
    durability: 20,
    localAvailability: 50,
    easeOfConstruction: 50,
  },
  "Eco-Friendly": {
    budget: 20,
    sustainability: 100,
    durability: 40,
    localAvailability: 80,
    easeOfConstruction: 30,
  },
  Durable: {
    budget: 20,
    sustainability: 10,
    durability: 100,
    localAvailability: 30,
    easeOfConstruction: 30,
  },
  Luxury: {
    budget: 0,
    sustainability: 80,
    durability: 90,
    localAvailability: 20,
    easeOfConstruction: 50,
  },
};

/**
 * --- UPDATED ---
 * Creates a new, fully-formed project object with all default values.
 */
const createNewProject = (projectName: string, totalArea: number): Project => ({
  id: crypto.randomUUID(),
  projectName: projectName,
  totalArea: totalArea,
  estimatedCost: 0,
  status: 0,
  subprojects: [
    { name: "Foundation & Plinth Beam", status: "Not Started", progress: 0 },
    { name: "Superstructure", status: "Not Started", progress: 0 },
  ],
  inputs: {
    buildingType: "Residential Low-Rise",
    location: "Thrissur, Kerala",
    expectedLifespan: 50,
    latlon: null,
    climateZone: "Hot-Humid",
    exposureCondition: "Mild",
    seismicZone: "III",
    soilType: "Clay",
    proximityToSaltwater: false,
    highUVExposure: false,
    elementToAnalyze: "all",
    imposedLoad: 2.0,
    superimposedDeadLoad: 1.0,
    targetConcreteGrade: "M25",
    targetSteelGrade: "Fe415",
    fireResistanceRating: "2-hour",
    insulationRValue: 0,
    complianceRequirement: "IS_Code_Only",
    greenBuildingRating: "None",
    targetEmbodiedCarbon: 0,
    targetRecycledContentPercent: 0,
    targetBudgetPerUnit: 0,
    projectTimelineMonths: 12,
    supplierLocationPreferenceKm: 0,
  },
  quantities: {
    con_foundations_m3: 0,
    con_columns_m3: 0,
    con_beams_m3: 0,
    con_slabs_m3: 0,
    steel_reinforcement_kg: 0,
    masonry_walls_m3: 0,
    masonry_infill_m3: 0,
  },
  priorities: {
    activeStrategy: "Balanced",
    ...STRATEGY_PRESETS["Balanced"],
  },
  pipelineStatus: {
    inputs: "pending",
    quantities: "pending",
  },
  // --- NEW: Add default AI state ---
  aiSummary: "",
  aiSources: [],
});

// Create one project by default for demonstration
const initialProjectState = createNewProject(
  "GEC Thrissur - New Library Wing",
  12500
);

const HomePage: FC = () => {
  // --- 1. STATE MANAGEMENT ---
  const [currentPage, setCurrentPage] = useState<Page>("PROJECT_SELECTION");
  const [projects, setProjects] = useState<Project[]>([initialProjectState]);
  const [activeProjectId, setActiveProjectId] = useState<string | undefined>(
    initialProjectState.id
  );
  const [compareMaterial1, setCompareMaterial1] = useState<
    Material | undefined
  >(mockMaterialDatabase[0]);
  const [compareMaterial2, setCompareMaterial2] = useState<
    Material | undefined
  >(mockMaterialDatabase[2]);

  // --- 2. DERIVED STATE ---
  const activeProject = useMemo(() => {
    return projects.find((p) => p.id === activeProjectId);
  }, [projects, activeProjectId]);

  const recommendedMaterials = useMemo(() => {
    if (!activeProject) return [];
    const { priorities, inputs } = activeProject;
    return calculateScores(mockMaterialDatabase, priorities, inputs);
  }, [activeProject]);

  const calculatedCost = useMemo(() => {
    if (
      !activeProject ||
      activeProject.pipelineStatus.quantities !== "complete"
    ) {
      return 0;
    }
    const { totalCost } = generateBOQ(activeProject, mockMaterialDatabase);
    return Math.round((totalCost / 10000000) * 100) / 100;
  }, [activeProject]);

  useEffect(() => {
    if (
      activeProject &&
      calculatedCost > 0 &&
      activeProject.estimatedCost !== calculatedCost
    ) {
      handleUpdateProjectDetails(
        activeProject.id,
        "estimatedCost",
        calculatedCost
      );
    }
  }, [calculatedCost, activeProject]);

  // --- 3. HANDLER FUNCTIONS ---
  const handlePageNavigation = (page: Page) => {
    if (page === "PROJECT_SELECTION" || page === "SETTINGS") {
      setCurrentPage(page);
      return;
    }
    if (!activeProject) return;
    if (page === "UPLOAD_CAD") {
      setCurrentPage(page);
      return;
    }
    const status = activeProject.pipelineStatus;
    if (page === "INPUT_PARAMETERS") {
      setCurrentPage(page);
      return;
    }
    if (page === "QUANTITY_TAKEOFF") {
      if (status.inputs === "complete") {
        setCurrentPage(page);
      }
      return;
    }
    if (
      page === "STRATEGY" ||
      page === "COMPARE" ||
      page === "REPORT" ||
      page === "DASHBOARD"
    ) {
      if (status.inputs === "complete" && status.quantities === "complete") {
        setCurrentPage(page);
      } else if (page === "DASHBOARD") {
        setCurrentPage(page);
      }
      return;
    }
  };

  const handleProjectChange = <
    S extends "inputs" | "priorities" | "quantities"
  >(
    section: S,
    key: keyof Project[S],
    value: Project[S][keyof Project[S]]
  ) => {
    setProjects((prevProjects) =>
      prevProjects.map((proj) => {
        if (proj.id !== activeProjectId) return proj;
        if (section === "priorities" && key === "activeStrategy") {
          const newStrategy = value as StrategyType;
          return {
            ...proj,
            priorities: {
              ...STRATEGY_PRESETS[newStrategy],
              activeStrategy: newStrategy,
            },
          };
        }
        return {
          ...proj,
          [section]: {
            ...proj[section],
            [key]: value,
          },
        };
      })
    );
  };

  const handleUpdateProjectDetails = (
    projectId: string,
    key: "estimatedCost" | "totalArea" | "status",
    value: number
  ) => {
    setProjects((prevProjects) =>
      prevProjects.map((proj) =>
        proj.id === projectId ? { ...proj, [key]: value } : proj
      )
    );
  };

  const handleSaveInputs = (updatedInputs: ProjectInputs) => {
    setProjects((prevProjects) =>
      prevProjects.map((proj) =>
        proj.id === activeProjectId
          ? {
              ...proj,
              inputs: updatedInputs,
              pipelineStatus: { ...proj.pipelineStatus, inputs: "complete" },
            }
          : proj
      )
    );
    setCurrentPage("QUANTITY_TAKEOFF");
  };

  const handleSaveQuantities = (updatedQuantities: ProjectQuantities) => {
    setProjects((prevProjects) =>
      prevProjects.map((proj) =>
        proj.id === activeProjectId
          ? {
              ...proj,
              quantities: updatedQuantities,
              pipelineStatus: {
                ...proj.pipelineStatus,
                quantities: "complete",
              },
            }
          : proj
      )
    );
    setCurrentPage("STRATEGY");
  };

  const handleCreateProject = (newProject: Project) => {
    setProjects((prev) => [...prev, newProject]);
    setActiveProjectId(newProject.id);
    setCurrentPage("INPUT_PARAMETERS");
  };

  const handleCadUploadComplete = (projectId: string, newTotalArea: number) => {
    setProjects((prevProjects) =>
      prevProjects.map((proj) =>
        proj.id === projectId
          ? {
              ...proj,
              totalArea: newTotalArea,
            }
          : proj
      )
    );
    handleUpdateProjectDetails(projectId, "totalArea", newTotalArea);
    setCurrentPage("INPUT_PARAMETERS");
  };

  // --- NEW: Handler to save the AI summary to the project state ---
  const handleAiReportGenerated = (
    summary: string,
    sources: { uri: string; title: string }[]
  ) => {
    if (!activeProjectId) return;
    setProjects((prevProjects) =>
      prevProjects.map((proj) =>
        proj.id === activeProjectId
          ? { ...proj, aiSummary: summary, aiSources: sources }
          : proj
      )
    );
  };
  // --- END NEW ---

  // --- 4. RENDER FUNCTION ---
  const renderPage = () => {
    if (currentPage === "PROJECT_SELECTION") {
      return <NewProjectView onCreateProject={handleCreateProject} />;
    }

    if (currentPage === "SETTINGS") {
      return <SettingsView />;
    }

    if (!activeProject) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-center p-8 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold text-gray-700">
              No Project Selected
            </h2>
            <p className="text-gray-500 mt-2">
              Please select a project or create a new one.
            </p>
          </div>
        </div>
      );
    }

    if (currentPage === "UPLOAD_CAD") {
      return (
        <UploadCADView
          activeProject={activeProject}
          onUploadComplete={handleCadUploadComplete}
          setCurrentPage={setCurrentPage}
        />
      );
    }

    if (currentPage === "DASHBOARD") {
      return (
        <DashboardView
          project={activeProject}
          onUploadClick={() => setCurrentPage("UPLOAD_CAD")}
          onUpdateProjectDetails={handleUpdateProjectDetails}
          activeStrategy={activeProject.priorities.activeStrategy}
        />
      );
    }

    // Show Pipeline steps
    return (
      <>
        <Stepper
          activePage={currentPage}
          status={activeProject.pipelineStatus}
          onStepClick={handlePageNavigation}
        />

        {currentPage === "INPUT_PARAMETERS" && (
          <InputParametersView
            inputs={activeProject.inputs}
            onSave={handleSaveInputs}
            onChange={handleProjectChange as any}
          />
        )}

        {currentPage === "QUANTITY_TAKEOFF" && (
          <QuantityTakeoffView
            inputs={activeProject.inputs}
            quantities={activeProject.quantities}
            totalAreaSqFt={activeProject.totalArea}
            onSave={handleSaveQuantities}
            onChange={handleProjectChange as any}
          />
        )}

        {/* --- UPDATED: No longer needs 'inputs' prop --- */}
        {currentPage === "STRATEGY" && (
          <MaterialStrategyView
            priorities={activeProject.priorities}
            onChange={handleProjectChange as any}
            suggestions={recommendedMaterials}
          />
        )}
        {currentPage === "COMPARE" && (
          <CompareView
            material1={compareMaterial1}
            material2={compareMaterial2}
            setMaterial1={setCompareMaterial1}
            setMaterial2={setCompareMaterial2}
            allMaterials={mockMaterialDatabase}
          />
        )}

        {/* --- UPDATED: Pass all new props to ReportView --- */}
        {currentPage === "REPORT" && (
          <ReportView
            project={activeProject}
            recommendations={recommendedMaterials}
            allMaterials={mockMaterialDatabase}
            onGenerateAiReport={handleAiReportGenerated} // <-- NEW
          />
        )}
      </>
    );
  };

  // --- 5. MAIN RETURN ---
  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      <Sidebar
        currentPage={currentPage}
        setCurrentPage={handlePageNavigation}
        projects={projects}
        activeProjectId={activeProjectId}
        setActiveProjectId={setActiveProjectId}
      />
      <main className="flex-1 overflow-y-auto p-6 md:p-8">{renderPage()}</main>
    </div>
  );
};

export default HomePage;
