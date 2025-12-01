"use client";

import React, { FC, useState } from "react";
import {
  Project,
  ProjectInputs,
  ProjectPriorities,
  PipelineStatus,
} from "@/types"; // Import all types
import {
  FormSection,
  InputRow,
  TextField,
} from "@/components/ui/FormComponents";
import { Building, Ruler } from "lucide-react";

// THIS IS THE UPDATED, CORRECT TEMPLATE
// It provides default values for ALL fields in ProjectInputs
const newProjectTemplate: Omit<Project, "id" | "projectName" | "totalArea"> = {
  estimatedCost: 0,
  status: 0,
  subprojects: [
    { name: "Foundation & Plinth Beam", status: "Not Started", progress: 0 },
    { name: "Superstructure", status: "Not Started", progress: 0 },
  ],
  inputs: {
    // Section 1
    buildingType: "Residential Low-Rise",
    location: "Thrissur, Kerala",
    expectedLifespan: 50,

    // Section 2
    climateZone: "Hot-Humid",
    exposureCondition: "Mild",
    seismicZone: "III",
    soilType: "Clay",
    proximityToSaltwater: false,
    highUVExposure: false,

    // Section 3
    elementToAnalyze: "all",
    imposedLoad: 2.0,
    superimposedDeadLoad: 1.0,
    targetConcreteGrade: "M25",
    targetSteelGrade: "Fe415",
    fireResistanceRating: "2-hour",
    insulationRValue: 0, // 0 = no requirement

    // Section 4
    complianceRequirement: "IS_Code_Only",
    greenBuildingRating: "None",
    targetEmbodiedCarbon: 0, // 0 = no requirement
    targetRecycledContentPercent: 0, // 0 = no requirement

    // Section 5
    targetBudgetPerUnit: 0, // 0 = no requirement
    projectTimelineMonths: 12,
    supplierLocationPreferenceKm: 0, // 0 = no requirement
  },
  priorities: {
    budget: 50,
    sustainability: 50,
    durability: 50,
    localAvailability: 50,
    easeOfConstruction: 50,
  },
  pipelineStatus: {
    inputs: "pending",
  },
};

interface NewProjectViewProps {
  // This handler will be passed down from app/page.tsx
  onCreateProject: (newProject: Project) => void;
}

/** The "New Project" page component */
export const NewProjectView: FC<NewProjectViewProps> = ({
  onCreateProject,
}) => {
  const [projectName, setProjectName] = useState("");
  const [totalArea, setTotalArea] = useState(1000);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName || !totalArea) {
      // Use a more professional modal/toast in a real app
      console.error("Please fill out all fields.");
      return;
    }

    const newProject: Project = {
      ...newProjectTemplate,
      id: crypto.randomUUID(), // Create a unique ID
      projectName: projectName,
      totalArea: totalArea,
    };

    onCreateProject(newProject);
  };

  return (
    <div
      className="max-w-4xl mx-auto space-y-8 animate-fadeIn"
      style={{ animation: "fadeIn 0.5s ease-out" }}
    >
      <h2 className="text-3xl font-bold text-gray-800">Create a New Project</h2>
      <p className="text-gray-600 text-lg">
        Start a new project analysis. You can add more details later.
      </p>

      <form onSubmit={handleSubmit}>
        <FormSection title="Core Project Details">
          <InputRow>
            <TextField
              label="Project Name"
              icon={Building}
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g., My New Residential Project"
            />
            <TextField
              label="Total Area (sq ft)"
              icon={Ruler}
              type="number"
              value={totalArea}
              onChange={(e) => setTotalArea(parseInt(e.target.value, 10))}
              placeholder="e.g., 1000"
            />
          </InputRow>
          <div className="pt-4 text-right">
            <button
              type="submit"
              className="bg-teal-600 text-white px-6 py-2.5 rounded-lg shadow-md hover:bg-teal-700 transition duration-150 font-medium"
            >
              Create Project
            </button>
          </div>
        </FormSection>
      </form>
    </div>
  );
};
