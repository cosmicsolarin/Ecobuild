"use client";

import React, { FC, useMemo, useState } from "react";
import { Project, Material } from "@/types";
import {
  BarChart2,
  CheckCircle,
  XCircle,
  Loader2,
  WandSparkles,
  Download,
  FileText,
  Thermometer,
  Shield,
  Ruler,
  MapPin,
  Calendar,
} from "lucide-react";
import numeral from "numeral";
import { generateBOQ } from "@/lib/engine";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ReportViewProps {
  project: Project;
  recommendations: (Material & { totalScore: number })[];
  allMaterials: Material[];
  onGenerateAiReport: (
    summary: string,
    sources: { uri: string; title: string }[]
  ) => void;
}

const formatNum = (num: number) => numeral(num).format("0,0.00");
const formatCurrency = (num: number) => "₹" + numeral(num).format("0,0.00");

// ID for injected safe stylesheet
const SCREENSHOT_SAFE_STYLE_ID = "screenshot-safe";

const handleDownloadPDF = async () => {
  const reportElement = document.getElementById("report-content");
  if (!reportElement) {
    console.error("Report element not found");
    return;
  }

  const downloadBtn = document.getElementById("download-btn-text");
  if (downloadBtn) downloadBtn.innerText = "Generating...";

  // OPTIONAL: If you still want to inline computed color-like props as extra safety,
  // keep your original inlining routine here. Omitted for brevity.

  try {
    // Dynamic import of html2canvas-pro (prevents bundler from pre-evaluating)
    const html2canvasModule = await import("html2canvas-pro");
    const html2canvas = html2canvasModule.default ?? html2canvasModule;

    // Call html2canvas-pro on the report element
    // html2canvas-pro accepts same options as html2canvas; vendor may have extra options — check docs.
    const canvas = await html2canvas(reportElement, {
      scale: 2,
      useCORS: true,
      // pro-specific options (if supported) can be passed here.
      // e.g. enable modern color support (package dependent): modernColorSupport: true
    });

    // After obtaining 'canvas' from html2canvas-pro
    // CONFIG: adjust to trade quality vs size
    const TARGET_WIDTH_PX = 1500; // target width in pixels (1500 is good for screen & print)
    const JPEG_QUALITY = 0.8; // 0.6-0.85 typical range
    const DPI = 72; // jsPDF works in "pt"/mm mapping; we use mm below

    // 1) Downscale the canvas to target width while preserving aspect ratio
    const downscaleCanvas = (
      srcCanvas: HTMLCanvasElement,
      targetWidth: number
    ) => {
      if (srcCanvas.width <= targetWidth) return srcCanvas; // already small enough
      const ratio = targetWidth / srcCanvas.width;
      const targetHeight = Math.round(srcCanvas.height * ratio);
      const tmp = document.createElement("canvas");
      tmp.width = targetWidth;
      tmp.height = targetHeight;
      const ctx = tmp.getContext("2d");
      if (!ctx) return srcCanvas;
      // use drawImage for fast downscale; for nicer resampling you can use incremental downscale
      ctx.drawImage(srcCanvas, 0, 0, tmp.width, tmp.height);
      return tmp;
    };

    const downscaled = downscaleCanvas(canvas, TARGET_WIDTH_PX);

    // 2) Prepare jsPDF
    const jspdfModule = await import("jspdf");
    const pdf = new jspdfModule.jsPDF("p", "mm", "a4");
    const pdfWidthMm = pdf.internal.pageSize.getWidth();
    const pdfHeightMm = pdf.internal.pageSize.getHeight();

    // 3) Convert pixels -> mm scale factor for this downscaled canvas when fitting width to pdf width
    // jsPDF addImage uses PDF units (mm here). We'll compute image height in mm to keep aspect ratio.
    const pxToMm = (px: number) => (px * 25.4) / DPI; // px @ DPI -> mm

    // Fit image width to pdf page width
    const imgWidthMm = pdfWidthMm;
    const imgHeightMm = (downscaled.height / downscaled.width) * imgWidthMm;

    // 4) If the image height fits on one page, just add JPG once
    if (imgHeightMm <= pdfHeightMm) {
      const jpgDataUrl = downscaled.toDataURL("image/jpeg", JPEG_QUALITY);
      pdf.addImage(jpgDataUrl, "JPEG", 0, 0, imgWidthMm, imgHeightMm);
    } else {
      // 5) Slice vertically into pages: draw slices from downscaled canvas onto a temporary canvas then export each slice
      const sliceHeightPx = Math.round(
        (pdfHeightMm / imgWidthMm) * downscaled.width
      ); // page height in px relative to scaled image
      const totalSlices = Math.ceil(downscaled.height / sliceHeightPx);

      for (let i = 0; i < totalSlices; i++) {
        // create slice canvas
        const slice = document.createElement("canvas");
        slice.width = downscaled.width;
        const thisSliceHeight =
          i === totalSlices - 1
            ? downscaled.height - i * sliceHeightPx
            : sliceHeightPx;
        slice.height = thisSliceHeight;
        const sctx = slice.getContext("2d")!;
        sctx.drawImage(
          downscaled,
          0,
          i * sliceHeightPx,
          downscaled.width,
          thisSliceHeight,
          0,
          0,
          slice.width,
          slice.height
        );

        const jpg = slice.toDataURL("image/jpeg", JPEG_QUALITY);
        const yPosMm = 0;
        // add to PDF (add new page after first)
        if (i > 0) pdf.addPage();
        pdf.addImage(
          jpg,
          "JPEG",
          0,
          yPosMm,
          imgWidthMm,
          (slice.height / slice.width) * imgWidthMm
        );
      }
    }

    // 6) Save
    pdf.save("EcoBuild_AI_Report.pdf");
  } catch (err) {
    console.error("Error generating PDF:", err);
  } finally {
    if (downloadBtn) downloadBtn.innerText = "Download PDF";
  }
};

// --- END NEW ---

// --- Helper for rendering the overview tables ---
const ReportInfoRow: FC<{
  label: string;
  value: React.ReactNode;
  icon: React.ElementType;
}> = ({ label, value, icon: Icon }) => (
  <div className="flex items-start space-x-3">
    <Icon className="w-5 h-5 text-teal-700 mt-1 shrink-0" />
    <div>
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="text-base font-semibold text-gray-800">{String(value)}</p>
    </div>
  </div>
);

// ReportView component
export const ReportView: FC<ReportViewProps> = ({
  project,
  recommendations,
  allMaterials,
  onGenerateAiReport,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { inputs, priorities, aiSummary, aiSources } = project;

  const { boqItems, totalCost } = useMemo(() => {
    return generateBOQ(project, allMaterials);
  }, [project, allMaterials]);

  const handleGenerateSummary = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/generate-strategy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs, priorities }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to generate summary");
      }

      const { text, sources } = await response.json();
      onGenerateAiReport(text, sources || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="space-y-8 animate-fadeIn"
      style={{ animation: "fadeIn 0.5s ease-out" }}
    >
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <h2 className="text-3xl font-bold text-gray-800">5. Summary Report</h2>
        <button
          onClick={handleDownloadPDF}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gray-700 text-white rounded-lg shadow-md hover:bg-gray-800 transition duration-150 font-medium"
        >
          <Download className="w-5 h-5" />
          <span id="download-btn-text">Download PDF</span>
        </button>
      </div>

      <div
        id="report-content"
        className="bg-white p-8 md:p-12 rounded-lg shadow-lg"
      >
        <div className="flex justify-between items-center border-b-2 border-gray-200 pb-6 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-teal-700">EcoBuild AI</h1>
            <p className="text-lg text-gray-600">
              Smart Material Selection Report
            </p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-gray-800">{project.projectName}</p>
            <p className="text-sm text-gray-500">
              Date: {new Date().toLocaleDateString("en-IN")}
            </p>
          </div>
        </div>

        {/* 1. Project Overview */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">
            1. Project Overview
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <ReportInfoRow
              label="Project Type"
              value={inputs.buildingType}
              icon={FileText}
            />
            <ReportInfoRow
              label="Location"
              value={inputs.location}
              icon={MapPin}
            />
            <ReportInfoRow
              label="Expected Lifespan"
              value={`${inputs.expectedLifespan} years`}
              icon={Calendar}
            />
            <ReportInfoRow
              label="Total Floor Area"
              value={`${project.totalArea.toLocaleString()} sq ft`}
              icon={Ruler}
            />
            <ReportInfoRow
              label="Selected AI Strategy"
              value={priorities.activeStrategy}
              icon={Shield}
            />
          </div>
        </section>

        {/* 2. Environmental & Site Parameters */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">
            2. Environmental & Site Parameters
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <ReportInfoRow
              label="Climate Zone"
              value={inputs.climateZone}
              icon={Thermometer}
            />
            <ReportInfoRow
              label="Soil Type"
              value={inputs.soilType}
              icon={BarChart2}
            />
            <ReportInfoRow
              label="IS 1893 Seismic Zone"
              value={`Zone ${inputs.seismicZone}`}
              icon={BarChart2}
            />
            <ReportInfoRow
              label="IS 456 Exposure"
              value={inputs.exposureCondition}
              icon={BarChart2}
            />
            <ReportInfoRow
              label="Coastal"
              value={inputs.proximityToSaltwater ? "Yes" : "No"}
              icon={BarChart2}
            />
          </div>
        </section>

        {/* 3. BOQ (shortened for brevity) */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">
            3. Preliminary Cost Estimate (BOQ)
          </h2>
          <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr className="text-left text-sm text-gray-600 uppercase">
                  <th className="py-3 px-4">Item</th>
                  <th className="py-3 px-4">Recommended Material</th>
                  <th className="py-3 px-4 text-right">Quantity</th>
                  <th className="py-3 px-4 text-right">Rate</th>
                  <th className="py-3 px-4 text-right">Total (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {boqItems.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-800">
                      {item.item}
                    </td>
                    <td className="py-3 px-4 font-medium text-teal-700">
                      {item.material}
                    </td>
                    <td className="py-3 px-4 text-gray-600 text-right">
                      {formatNum(item.quantity)} {item.unit}
                    </td>
                    <td className="py-3 px-4 text-gray-600 text-right">
                      {formatCurrency(item.rate)}
                    </td>
                    <td className="py-3 px-4 text-gray-800 font-bold text-right">
                      {formatCurrency(item.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-100">
                  <td
                    colSpan={4}
                    className="py-4 px-4 text-right text-lg font-bold text-gray-900"
                  >
                    Estimated Total Material Cost:
                  </td>
                  <td className="py-4 px-4 text-2xl font-bold text-teal-700 text-right">
                    {formatCurrency(totalCost)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* 4 & 5 trimmed for brevity in this example (keeps structure same as your original) */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">
            4. Top Ranked Materials (Database)
          </h2>
          <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr className="text-left text-sm text-gray-600 uppercase">
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Material</th>
                  <th className="py-3 px-4">IS Code</th>
                  <th className="py-3 px-4">AI Score</th>
                  <th className="py-3 px-4">Unit Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recommendations.length > 0 ? (
                  recommendations.map((item, index) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-800 text-center">
                        {index + 1}
                      </td>
                      <td className="py-3 px-4 font-medium text-teal-700">
                        {item.name}
                      </td>
                      <td className="py-3 px-4 text-gray-600 text-sm">
                        {item.isCodeCompliant ? (
                          <span className="flex items-center text-green-700">
                            <CheckCircle className="w-4 h-4 mr-1.5" />
                            {item.IS_codes}
                          </span>
                        ) : (
                          <span className="flex items-center text-yellow-700">
                            <XCircle className="w-4 h-4 mr-1.5" />
                            {item.IS_codes}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-lg font-bold text-gray-800">
                        {item.totalScore.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-gray-600 text-sm">
                        {formatCurrency(item.unitCost)} / {item.unit}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center text-gray-500 py-8">
                      No materials in the database match your filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mb-8">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b pb-2 mb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              5. Generative AI Strategy Report
            </h2>
            <button
              onClick={handleGenerateSummary}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-lg shadow-md hover:bg-teal-700 transition duration-150 font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <WandSparkles className="w-5 h-5" />
              )}
              <span>
                {isLoading
                  ? "Generating..."
                  : `Generate ${priorities.activeStrategy} Report`}
              </span>
            </button>
          </div>

          <div className="mt-6">
            {isLoading && (
              <div className="flex flex-col items-center justify-center p-8 text-gray-500">
                <Loader2 className="w-8 h-8 animate-spin" />
                <p className="mt-2 text-sm font-medium">
                  AI is analyzing your 20+ project inputs...
                </p>
              </div>
            )}
            {error && (
              <div className="p-4 text-center bg-red-50 border border-red-200 rounded-lg text-red-700">
                <p className="font-bold">Generation Failed</p>
                <p className="text-sm">{error}</p>
              </div>
            )}
            {aiSummary && (
              <>
                <div className="markdown-content">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {aiSummary}
                  </ReactMarkdown>
                </div>

                {aiSources.length > 0 && (
                  <div className="mt-6 border-t pt-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">
                      Sources:
                    </h4>
                    <ul className="list-disc list-inside space-y-1">
                      {aiSources.map((source, index) => (
                        <li key={index} className="text-xs">
                          <a
                            href={source.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-teal-600 hover:underline"
                          >
                            {source.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
            {!isLoading && !aiSummary && !error && (
              <div className="text-center p-8 text-gray-500 border border-dashed rounded-lg">
                <p>
                  Click "Generate Report" to get an expert-level, 10-section
                  analysis from the Generative AI.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
