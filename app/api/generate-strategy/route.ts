import { NextResponse } from "next/server";
import { ProjectInputs, ProjectPriorities } from "@/types";

/**
 * An exponential backoff function to retry failed API requests.
 */
async function fetchWithBackoff(
  url: string,
  options: RequestInit,
  retries = 5,
  delay = 1000
): Promise<Response> {
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }
    return response;
  } catch (error) {
    if (retries > 0) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      return fetchWithBackoff(url, options, retries - 1, delay * 2);
    } else {
      throw error;
    }
  }
}

/**
 * --- UPDATED: New 10-Section Report Prompt ---
 * Builds the SYSTEM prompt to define the AI's role and rules.
 */
function buildSystemPrompt(): string {
  return `You are "EcoBuild AI," an expert-level Senior Civil Engineering consultant specializing in sustainable materials for construction in India.
Your task is to generate a complete "Smart Material Selection Report" based on the user's defined inputs and chosen strategy.

**Rules:**
1.  **Be Professional and Concise:** Use clear engineering terminology. Structure your response with Markdown (headings, lists, tables).
2.  **Focus on India:** Your advice MUST be relevant to the Indian context (IS Codes, climate, material availability in India).
3.  **Use Grounding:** Base your specific material suggestions and regional advice on the provided Google Search results.
4.  **Adhere to the User's Strategy:** The user will provide a chosen strategy (e.g., "Economical", "Eco-Friendly"). Your *entire report* must be biased towards that goal.
5.  **Address Key Constraints:** Directly address how your recommendations satisfy the user's most critical inputs.
6.  **Provide Actionable Insights:** Do not just list materials. Explain *why* they are a good fit.

**Output Structure (You MUST follow this 10-section structure):**

## 1. Project Overview
(Briefly summarize the key project parameters: Type, Location, Lifespan, and selected AI Strategy)

## 2. Environmental & Site Parameters
(Summarize the site conditions: Climate Zone, Soil Type, Seismic Zone, Exposure Condition)

## 3. AI Recommendation (based on Site)
(Write 2-3 sentences of high-level advice based on the environmental parameters, like in the user's PDF mock)

## 4. Material Strategy - [User's Chosen Strategy]
(Create a table with columns: Material, Est. Cost (INR), Sustainability Score, Durability, Thermal Efficiency, Recyclability, Supplier. Fill with 3-5 *grounded* material suggestions that fit the user's strategy.)

## 5. AI Priority Analysis
(Write a short paragraph analyzing the user's priorities, e.g., "Your configuration prioritizes sustainability...")

## 6. Comparative Insights
(Create a simple comparison table or list for 2-3 key materials, focusing on trade-offs)

## 7. Performance Simulation (Al Summary)
(Create a table with columns: Parameter, Score (/100), Remarks. Include 'Structural Stability', 'Energy Efficiency', 'Embodied Carbon Reduction', 'Recyclability Index'.)

## 8. Final Recommendations
(Provide 3-5 bullet points of final, actionable advice.)

## 9. Generated Insights (Al Notes)
(Write 3-4 bullet points of deeper insights, like in the user's PDF mock, e.g., "Estimated CO2 reduction: 62%...", "Maintenance interval extended...")

## 10. Certification Readiness
(Briefly state the potential for GRIHA/LEED based on the recommendations, e.g., "GRIHA: 5-Star Potential")
`;
}
// --- END UPDATED ---

/**
 * Builds the USER prompt containing all the project-specific data.
 */
function buildUserPrompt(
  inputs: ProjectInputs,
  priorities: ProjectPriorities
): string {
  return `
Here are my project's input parameters. Please generate the "Smart Material Selection Report" following the 10-section structure.

**CRITICAL: My chosen strategy is: "${priorities.activeStrategy}"**
My entire report must be optimized for this goal. The tables and recommendations must reflect this strategy.

**1. Project Definition:**
* **Project Type:** ${inputs.buildingType}
* **Expected Lifespan:** ${inputs.expectedLifespan} years
* **Location:** ${inputs.location}

**2. Site & Environmental Conditions:**
* **Climate Zone:** ${inputs.climateZone}
* **IS 456 Exposure Condition:** ${inputs.exposureCondition}
* **IS 1893 Seismic Zone:** ${inputs.seismicZone}
* **Soil Type:** ${inputs.soilType}
* **Proximity to Saltwater:** ${inputs.proximityToSaltwater ? "Yes" : "No"}
* **High UV Exposure:** ${inputs.highUVExposure ? "Yes" : "No"}

**3. Structural & Performance Requirements:**
* **Element to Analyze:** ${inputs.elementToAnalyze}
* **Imposed Load:** ${inputs.imposedLoad} kN/m²
* **Superimposed Dead Load:** ${inputs.superimposedDeadLoad} kN/m²
* **Target Concrete Grade:** ${inputs.targetConcreteGrade}
* **Target Steel Grade:** ${inputs.targetSteelGrade}
* **Fire Resistance Rating:** ${inputs.fireResistanceRating}
* **Insulation R-Value:** ${inputs.insulationRValue}

**4. Sustainability & Compliance Goals:**
* **Compliance Requirement:** ${inputs.complianceRequirement}
* **Green Building Rating Goal:** ${inputs.greenBuildingRating}
* **Target Max Embodied Carbon:** ${
    inputs.targetEmbodiedCarbon > 0
      ? `${inputs.targetEmbodiedCarbon} kgCO₂e/m³`
      : "N/A"
  }
* **Target Min Recycled Content:** ${
    inputs.targetRecycledContentPercent > 0
      ? `${inputs.targetRecycledContentPercent}%`
      : "N/A"
  }

**5. Financial & Logistical Constraints:**
* **Target Budget:** ${
    inputs.targetBudgetPerUnit > 0 ? `₹${inputs.targetBudgetPerUnit}/m²` : "N/A"
  }
* **Project Timeline:** ${inputs.projectTimelineMonths} months
* **Supplier Location Preference:** ${
    inputs.supplierLocationPreferenceKm > 0
      ? `Within ${inputs.supplierLocationPreferenceKm} km`
      : "N/A"
  }
`;
}

// This is the Next.js API route handler
export async function POST(request: Request) {
  try {
    const { inputs, priorities } = (await request.json()) as {
      inputs: ProjectInputs;
      priorities: ProjectPriorities;
    };

    if (!inputs || !priorities) {
      return NextResponse.json(
        { error: "Missing project inputs or priorities" },
        { status: 400 }
      );
    }

    const systemPrompt = buildSystemPrompt();
    const userQuery = buildUserPrompt(inputs, priorities);

    const apiKey = process.env.GEMINI_API_KEY; // Leave as-is
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

    const payload = {
      contents: [{ parts: [{ text: userQuery }] }],
      tools: [{ google_search: {} }],
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      generationConfig: {
        temperature: 0.5,
        topK: 40,
        topP: 0.95,
      },
    };

    const response = await fetchWithBackoff(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    const candidate = result.candidates?.[0];
    if (candidate && candidate.content?.parts?.[0]?.text) {
      const text = candidate.content.parts[0].text;

      let sources: { uri: string; title: string }[] = [];
      const groundingMetadata = candidate.groundingMetadata;
      if (groundingMetadata && groundingMetadata.groundingAttributions) {
        sources = groundingMetadata.groundingAttributions
          .map((attribution: any) => ({
            uri: attribution.web?.uri,
            title: attribution.web?.title,
          }))
          .filter(
            (source: { uri: string; title: string }) =>
              source.uri && source.title
          );
      }
      return NextResponse.json({ text, sources });
    } else {
      console.error("Gemini API Error: Invalid response structure", result);
      return NextResponse.json(
        { error: "AI failed to generate a response. Please try again." },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
