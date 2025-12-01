"use client";

import React, { FC, useState, DragEvent, useMemo, useEffect } from "react";
import { Project, Page } from "@/types";
import {
  FileUp,
  Loader2,
  CheckCircle,
  XCircle,
  Ruler,
  Layers,
} from "lucide-react";
// Import our parser and its result type
import { parseDxfForArea, DxfParseResult } from "@/lib/dxfReader";

interface UploadCADViewProps {
  activeProject: Project;
  onUploadComplete: (projectId: string, newTotalArea: number) => void;
  setCurrentPage: (page: Page) => void;
}

type UploadStatus = "idle" | "dragging" | "parsing" | "success" | "error";
type DrawingUnit = "mm" | "cm" | "m" | "in" | "ft";

/**
 * Converts the raw, unitless area from the DXF file into square feet,
 * which is the standard unit for our application.
 */
const convertAreaToSqFt = (rawArea: number, unit: DrawingUnit): number => {
  const SQ_M_TO_SQ_FT = 10.7639;
  const SQ_CM_TO_SQ_FT = 0.00107639;
  const SQ_MM_TO_SQ_FT = 0.0000107639;
  const SQ_IN_TO_SQ_FT = 0.00694444;

  let areaInSqFt: number;

  switch (unit) {
    case "m":
      areaInSqFt = rawArea * SQ_M_TO_SQ_FT;
      break;
    case "cm":
      areaInSqFt = rawArea * SQ_CM_TO_SQ_FT;
      break;
    case "mm":
      areaInSqFt = rawArea * SQ_MM_TO_SQ_FT;
      break;
    case "in":
      areaInSqFt = rawArea * SQ_IN_TO_SQ_FT;
      break;
    case "ft":
      areaInSqFt = rawArea; // No conversion needed
      break;
    default:
      areaInSqFt = rawArea;
  }
  return Math.round(areaInSqFt * 100) / 100; // Round to 2 decimal places
};

/**
 * A component for uploading and parsing a DXF file.
 */
export const UploadCADView: FC<UploadCADViewProps> = ({
  activeProject,
  onUploadComplete,
  setCurrentPage,
}) => {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // --- STATE for the modal ---
  const [parseResult, setParseResult] = useState<DxfParseResult | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<DrawingUnit>("mm"); // Default to mm for India
  const [selectedLayer, setSelectedLayer] = useState<string>("BEST_GUESS");
  // --- END STATE ---

  const handleFileRead = (file: File) => {
    setStatus("parsing");
    setFileName(file.name);
    setError(null);

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const fileContent = e.target?.result as string;
        if (!fileContent) {
          throw new Error("File is empty.");
        }

        const result = parseDxfForArea(fileContent);

        // --- THIS IS THE UPDATED, SMARTER LOGIC ---
        if (
          result &&
          (result.bestGuessArea || Object.keys(result.layerAreas).length > 0)
        ) {
          // SUCCESS! We found a result.
          setStatus("success");
          setParseResult(result);

          // --- NEW "Smart Default" ---
          // If we found shapes on specific layers, ALWAYS default
          // to the first layer that has a shape.
          const layersWithArea = Object.keys(result.layerAreas);
          if (layersWithArea.length > 0) {
            setSelectedLayer(layersWithArea[0]); // e.g., Set default to "0"
          } else {
            // Only default to BEST_GUESS if no layer shapes were found.
            setSelectedLayer("BEST_GUESS");
          }
          // --- END NEW "Smart Default" ---
        } else {
          // We read the file, but couldn't find an area.
          throw new Error(
            "Could not automatically parse an area from this DXF file. Please ensure 'Total Area' text is included or the building footprint is a single, closed polyline."
          );
        }
        // --- END UPDATED LOGIC ---
      } catch (err: any) {
        setStatus("error");
        setError(err.message || "Could not read file");
      }
    };

    reader.onerror = () => {
      setStatus("error");
      setError("Failed to read the file.");
    };

    reader.readAsText(file);
  };

  const handleFileDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setStatus("idle");

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith(".dxf")) {
        handleFileRead(file);
      } else {
        setStatus("error");
        setError("Invalid file type. Please upload a .dxf file.");
      }
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (status !== "success") setStatus("dragging");
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (status !== "success") setStatus("idle");
  };

  // This automatically calculates the final area
  const finalAreaSqFt = useMemo(() => {
    if (!parseResult) return 0;

    let rawAreaToConvert: number | null = null;

    if (selectedLayer === "BEST_GUESS") {
      rawAreaToConvert = parseResult.bestGuessArea;
    } else if (parseResult.layerAreas[selectedLayer]) {
      rawAreaToConvert = parseResult.layerAreas[selectedLayer];
    } else {
      // Fallback if selected layer has no area (shouldn't happen if selected)
      rawAreaToConvert = parseResult.bestGuessArea;
    }

    if (rawAreaToConvert === null) return 0;

    return convertAreaToSqFt(rawAreaToConvert, selectedUnit);
  }, [parseResult, selectedUnit, selectedLayer]);

  const handleUnitConfirmation = () => {
    if (finalAreaSqFt <= 0) {
      setError("Cannot save an area of 0. Please check your layer selection.");
      return;
    }

    // 1. Update the main app's project state
    onUploadComplete(activeProject.id, finalAreaSqFt);

    // 2. Move to the next step
    setCurrentPage("INPUT_PARAMETERS");
  };

  const getBorderColor = () => {
    if (status === "dragging") return "border-teal-500";
    if (status === "error") return "border-red-500";
    if (status === "success") return "border-green-500";
    return "border-gray-300 border-dashed";
  };

  return (
    <div
      className="max-w-4xl mx-auto space-y-8 animate-fadeIn"
      style={{ animation: "fadeIn 0.5s ease-out" }}
    >
      <h2 className="text-3xl font-bold text-gray-800">
        Upload CAD Drawing (.dxf)
      </h2>
      <p className="text-gray-600 text-lg">
        Upload a **.dxf** file to automatically extract project data. The parser
        will try to find all closed shapes and layers.
      </p>

      <div
        className={`flex flex-col items-center justify-center p-12 border-2 ${getBorderColor()} rounded-lg bg-white shadow-sm transition-all duration-300 min-h-[300px]`}
        onDrop={handleFileDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {status === "idle" && (
          <>
            <FileUp className="w-16 h-16 text-gray-400" />
            <p className="mt-4 text-lg font-medium text-gray-600">
              Drag & drop your .dxf file here
            </p>
            <p className="text-sm text-gray-500">or click to browse</p>
          </>
        )}
        {status === "dragging" && (
          <p className="text-lg font-medium text-teal-600">
            Drop the file to parse
          </p>
        )}
        {status === "parsing" && (
          <div className="flex flex-col items-center">
            <Loader2 className="w-16 h-16 text-teal-600 animate-spin" />
            <p className="mt-4 text-lg font-medium text-gray-600">
              Parsing "{fileName}"...
            </p>
          </div>
        )}

        {/* --- v9 SUCCESS UI: The Data Extraction Modal --- */}
        {status === "success" && parseResult && (
          <div className="flex flex-col items-center text-center w-full">
            <CheckCircle className="w-16 h-16 text-green-600" />
            <p className="mt-4 text-lg font-medium text-gray-800">
              Successfully parsed "{fileName}"!
            </p>
            <p className="text-sm text-gray-600">
              Found {parseResult.layerNames.length} layers and{" "}
              {Object.keys(parseResult.layerAreas).length} closed shapes.
            </p>

            {/* --- LAYER SELECTOR --- */}
            <div className="w-full mt-6">
              <label
                htmlFor="layer-select"
                className="block text-sm font-medium text-gray-700 mb-2 text-left flex items-center gap-2"
              >
                <Layers className="w-4 h-4" /> Which layer contains the building
                footprint?
              </label>
              <select
                id="layer-select"
                value={selectedLayer}
                onChange={(e) => setSelectedLayer(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {/* --- Smart Default Option --- */}
                {parseResult.bestGuessArea && (
                  <option value="BEST_GUESS">
                    Best Guess (Bounding Box:{" "}
                    {parseResult.bestGuessArea.toLocaleString()})
                  </option>
                )}
                <optgroup label="Layers with Closed Shapes">
                  {Object.entries(parseResult.layerAreas).map(
                    ([name, area]) => (
                      <option key={name} value={name}>
                        {name} (Area: {area.toLocaleString()})
                      </option>
                    )
                  )}
                </optgroup>
                <optgroup label="Other Layers (No Closed Shapes)">
                  {parseResult.layerNames
                    .filter((name) => !parseResult.layerAreas[name]) // Only show layers not already listed
                    .map((name) => (
                      <option key={name} value={name} disabled>
                        {name} (No closed polylines found)
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>
            {/* --- END LAYER SELECTOR --- */}

            <div className="w-full mt-4">
              <label
                htmlFor="unit-select"
                className="block text-sm font-medium text-gray-700 mb-2 text-left"
              >
                What units was this drawing created in?
              </label>
              <select
                id="unit-select"
                value={selectedUnit}
                onChange={(e) => setSelectedUnit(e.target.value as DrawingUnit)}
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="mm">Millimeters (mm²)</option>
                <option value="cm">Centimeters (cm²)</option>
                <option value="m">Meters (m²)</option>
                <option value="in">Inches (in²)</option>
                <option value="ft">Feet (ft²)</option>
              </select>
            </div>

            <div className="w-full mt-6 p-4 bg-teal-50 border border-teal-200 rounded-lg">
              <p className="text-sm font-medium text-gray-600">
                Calculated Final Area:
              </p>
              <p className="text-2xl font-bold text-teal-800">
                {finalAreaSqFt.toLocaleString()} sq ft
              </p>
            </div>

            <button
              onClick={handleUnitConfirmation}
              className="w-full mt-6 bg-teal-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-teal-700 transition duration-150 font-medium"
            >
              Confirm & Continue to Input Parameters
            </button>
          </div>
        )}
        {/* --- END UPDATED UI --- */}

        {status === "error" && (
          <div className="flex flex-col items-center text-center">
            <XCircle className="w-16 h-16 text-red-500" />
            <p className="mt-4 text-lg font-medium text-red-700">
              Upload Failed
            </p>
            <p className="text-gray-600 max-w-md">{error}</p>
            <button
              onClick={() => setStatus("idle")}
              className="mt-6 bg-gray-600 text-white px-6 py-2.5 rounded-lg shadow-md hover:bg-gray-700 transition duration-150 font-medium"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
