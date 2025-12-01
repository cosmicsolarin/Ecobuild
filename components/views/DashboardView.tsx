"use client"; // <-- Add "use client"

import React, { FC, useState, ChangeEvent } from "react";
import { Project, StrategyType } from "@/types";
import { InfoCard, StatusBadge } from "@/components/ui/DashboardUI";
import { Ruler, DollarSign, Shield, Edit, Check } from "lucide-react";

interface DashboardViewProps {
  project: Project;
  onUploadClick: () => void;
  onUpdateProjectDetails: (
    projectId: string,
    key: "estimatedCost" | "totalArea" | "status",
    value: number
  ) => void;
  activeStrategy: StrategyType;
}

/** The "Project Overview" page component */
export const DashboardView: FC<DashboardViewProps> = ({
  project,
  onUploadClick,
  onUpdateProjectDetails,
  activeStrategy,
}) => {
  // --- NEW: Local state for editing ---
  const [isEditingArea, setIsEditingArea] = useState(false);
  const [area, setArea] = useState(project.totalArea);

  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [status, setStatus] = useState(project.status);
  // --- END NEW ---

  // --- NEW: Handlers for saving ---
  const handleAreaSave = () => {
    onUpdateProjectDetails(project.id, "totalArea", area);
    setIsEditingArea(false);
  };

  const handleStatusChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newStatus = parseInt(e.target.value, 10);
    setStatus(newStatus);
    // Auto-save on drag
    onUpdateProjectDetails(project.id, "status", newStatus);
  };
  // --- END NEW ---

  return (
    <div
      className="space-y-6 animate-fadeIn"
      style={{ animation: "fadeIn 0.5s ease-out" }}
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <h2 className="text-3xl font-bold text-gray-800">
          {project.projectName}
        </h2>
        <button
          onClick={onUploadClick}
          className="bg-teal-600 text-white px-5 py-2.5 rounded-lg shadow-md hover:bg-teal-700 transition duration-150 font-medium flex items-center justify-center gap-2"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 16.5V9.75m0 0l-3 3m3-3l3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.33-2.33 3 3 0 013.75 5.75m-1.548 3.375a3 3 0 01-4.242 0M9.75 19.5a3 3 0 01-4.242 0"
            />
          </svg>
          <span>Upload CAD or Drawing File</span>
        </button>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* --- UPDATED: Editable Area Card --- */}
        <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-between space-x-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-teal-100 rounded-full">
              <Ruler className="h-6 w-6 text-teal-700" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Area</p>
              {isEditingArea ? (
                <input
                  type="number"
                  value={area}
                  onChange={(e) => setArea(parseFloat(e.target.value))}
                  className="text-2xl font-bold text-gray-800 w-36 p-0 border-b-2 border-teal-500 focus:outline-none"
                />
              ) : (
                <p className="text-2xl font-bold text-gray-800">
                  {project.totalArea.toLocaleString()} sq ft
                </p>
              )}
            </div>
          </div>
          {isEditingArea ? (
            <button
              onClick={handleAreaSave}
              className="p-2 text-green-600 hover:bg-green-100 rounded-full shrink-0"
            >
              <Check className="h-5 w-5" />
            </button>
          ) : (
            <button
              onClick={() => setIsEditingArea(true)}
              className="p-2 text-gray-400 hover:bg-gray-100 rounded-full shrink-0"
            >
              <Edit className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* --- UPDATED: Auto-Calculated Cost Card --- */}
        <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
          <div className="p-3 bg-teal-100 rounded-full">
            <DollarSign className="h-6 w-6 text-teal-700" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Estimated Cost</p>
            <p className="text-2xl font-bold text-gray-800">
              {project.estimatedCost > 0
                ? `₹${project.estimatedCost} Cr`
                : "N/A"}
            </p>
            {project.pipelineStatus.quantities !== "complete" && (
              <p className="text-xs text-gray-400 -mt-1">
                Complete QTO to see cost
              </p>
            )}
          </div>
        </div>

        {/* --- DYNAMIC STRATEGY CARD (Unchanged) --- */}
        <InfoCard
          title="Active AI Strategy"
          value={activeStrategy}
          icon={Shield}
        />
      </div>

      {/* --- UPDATED: Editable Main Project Status --- */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-800">
            Main Project Status
          </h3>
          <span className="text-xl font-bold text-teal-700 bg-teal-100 px-3 py-1 rounded-md">
            {status}%
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={status}
          onChange={handleStatusChange}
          onMouseUp={() => setIsEditingStatus(false)} // This is just for show, it auto-saves
          className="w-full"
        />
      </div>

      {/* Subprojects Table (Unchanged) */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          Subprojects
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b text-left text-sm text-gray-500">
                <th className="py-2 px-3 font-medium">Subproject Name</th>
                <th className="py-2 px-3 font-medium">Status</th>
                <th className="py-2 px-3 font-medium">Progress</th>
                <th className="py-2 px-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {project.subprojects.map((sub, index) => (
                <tr key={index} className="border-b hover:bg-gray-50">
                  <td className="py-4 px-3 font-medium text-gray-700">
                    {sub.name}
                  </td>
                  <td className="py-4 px-3">
                    <StatusBadge status={sub.status} />
                  </td>
                  <td className="py-4 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div
                          className={`h-2.5 rounded-full ${
                            sub.status === "Completed"
                              ? "bg-green-600"
                              : sub.status === "In Progress"
                              ? "bg-blue-600"
                              : "bg-gray-400"
                          }`}
                          style={{ width: `${sub.progress}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-600 w-10 text-right">
                        {sub.progress}%
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-3 text-teal-600 font-medium cursor-pointer hover:underline text-sm text-right">
                    View Details
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
