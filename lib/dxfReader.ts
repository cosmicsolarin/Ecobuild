import DxfParser, { IEntity } from "dxf-parser";
// We do NOT import DxfTypes, as it's not working.
// We will only use the base IEntity.

// --- NEW: Define the parser's output structure ---
export interface DxfParseResult {
  bestGuessArea: number | null; // A fallback guess (from Bounding Box or largest shape)
  layerAreas: { [layerName: string]: number }; // e.g., { "A-WALLS": 150.5, "TitleBlock": 45000.0 }
  layerNames: string[]; // e.g., ["0", "A-WALLS", "TitleBlock", "Furniture"]
}

// --- HELPER FUNCTION (SMART) ---
/**
 * Calculates the area of a 2D polygon using the Shoelace Formula.
 * --- THIS IS THE FIX for the .x/.y errors ---
 * It now accepts `any[]` and performs runtime checks.
 */
const calculateShoelaceArea = (vertices: any[]): number => {
  let area = 0;

  // 1. Filter the array to *only* get the coordinate objects.
  const points = vertices.filter(
    (v: any): v is { x: number; y: number } =>
      typeof v === "object" && v.x !== undefined && v.y !== undefined
  );

  if (points.length < 3) return 0; // Not a polygon

  // 2. Run the Shoelace formula on the *clean* array.
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length; // The next vertex, wrapping around
    area += points[i].x * points[j].y;
    area -= points[j].x * points[i].y;
  }

  return Math.abs(area / 2);
};
// --- END HELPER FUNCTION ---

/**
 * --- UPGRADED "INTELLIGENT" PARSER v9 ---
 * Now uses `as any` to bypass broken type definitions.
 */
export const parseDxfForArea = (fileContent: string): DxfParseResult | null => {
  const parser = new DxfParser();
  try {
    const dxf = parser.parseSync(fileContent);

    if (!dxf) {
      console.log("DXF file is null or invalid.");
      return null;
    }

    const result: DxfParseResult = {
      bestGuessArea: null,
      layerAreas: {},
      layerNames: [],
    };

    // --- STRATEGY 1: Get All Layer Names ---
    if (dxf.tables && dxf.tables.layer && dxf.tables.layer.layers) {
      result.layerNames = Object.keys(dxf.tables.layer.layers);
    }

    // --- STRATEGY 2: Geometric Analysis (Parse Polylines by Layer) ---
    if (dxf.entities) {
      // 1. Filter all entities to get *both* LWPOLYLINE and POLYLINE types.
      //    We remove the failing type predicate.
      const allPolylines = dxf.entities.filter(
        (entity: IEntity) =>
          entity.type === "LWPOLYLINE" || entity.type === "POLYLINE"
      );

      // 2. Now, filter for ones that are closed and have vertices.
      const closedPolylines = allPolylines.filter((polyline) => {
        // --- THIS IS THE FIX ---
        // We cast to 'any' to access properties TypeScript can't find.
        const p = polyline as any;

        if (!p.vertices || p.vertices.length <= 2) return false;

        // Check for closed flag (1 = closed)
        if (p.flags === 1) {
          return true;
        }
        // Fallback for LWPOLYLINES that use the 'closed' boolean
        if (p.type === "LWPOLYLINE" && p.closed === true) {
          return true;
        }
        // --- END FIX ---

        return false;
      });

      if (closedPolylines.length > 0) {
        // 3. Calculate area for each closed polyline
        for (const polyline of closedPolylines) {
          // --- THIS IS THE FIX ---
          const p_any = polyline as any;
          const layerName = p_any.layer || "0"; // Default to layer "0"

          // We call our new, "smarter" Shoelace function.
          const area = calculateShoelaceArea(p_any.vertices);

          if (area > (result.layerAreas[layerName] || 0)) {
            result.layerAreas[layerName] = area;
          }
        }
        console.log(
          `Found ${closedPolylines.length} closed polylines across ${
            Object.keys(result.layerAreas).length
          } layers.`
        );

        const allFoundAreas = Object.values(result.layerAreas);
        if (allFoundAreas.length > 0) {
          result.bestGuessArea =
            Math.round(Math.max(...allFoundAreas) * 100) / 100;
        }
      } else {
        console.log("No closed polylines found.");
      }
    }

    // --- STRATEGY 1 (Re-run for Text): Find Text (Most Accurate) ---
    // We run this *after* geometry so our "bestGuess" is the shape,
    // but text (if found) will override it.
    if (dxf.entities) {
      const textEntities = dxf.entities.filter(
        (entity: IEntity) => entity.type === "TEXT" || entity.type === "MTEXT"
      );

      const areaTextEntity = textEntities.find((entity) => {
        // --- THIS IS THE FIX ---
        const t = entity as any;
        return t.text && t.text.toLowerCase().includes("total area");
      });

      if (areaTextEntity) {
        const text = (areaTextEntity as any).text;
        const match = text.match(/(\d[\d,.]*)/);
        if (match && match[1]) {
          const area = parseFloat(match[1].replace(/,/g, ""));
          if (!isNaN(area)) {
            console.log("Found area via text entity:", area);
            result.bestGuessArea = area; // Text overrides geometry
          }
        }
      }
    }

    // --- STRATEGY 3: Bounding Box (Fallback) ---
    if (
      result.bestGuessArea === null &&
      dxf.header &&
      dxf.header["$EXTMIN"] &&
      dxf.header["$EXTMAX"]
    ) {
      console.log("No closed shapes found. Using Bounding Box as fallback.");
      const min = dxf.header["$EXTMIN"];
      const max = dxf.header["$EXTMAX"];

      if (min.x != null && min.y != null && max.x != null && max.y != null) {
        const width = Math.abs(max.x - min.x);
        const height = Math.abs(max.y - min.y);
        const area = width * height;
        if (area > 0) {
          result.bestGuessArea = Math.round(area * 100) / 100;
        }
      }
    }

    // --- FINAL CHECK ---
    if (result.bestGuessArea === null) {
      console.log(
        "All parsing strategies failed. No text, no shapes, no bounding box."
      );
      return null;
    }

    // Ensure layer '0' is in the layer list if we found an area for it
    if (result.layerAreas["0"] && !result.layerNames.includes("0")) {
      result.layerNames.push("0");
    }

    return result;
  } catch (err) {
    console.error("Error parsing DXF file:", err);
    return null;
  }
};
