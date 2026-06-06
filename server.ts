import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Increase request size limits to handle base64 image uploads
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// Lazy initialiser for GoogleGenAI
let aiInstance: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "Missing GEMINI_API_KEY environment variable. Please configure this securely in Settings > Secrets."
      );
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// API endpoint for real-time Traffic Sign Recognition
app.post("/api/recognize", async (req, res) => {
  const startTime = Date.now();
  try {
    const { base64Image, presetId } = req.body;
    if (!base64Image) {
      return res.status(400).json({ error: "No image content provided" });
    }

    // Parse the image format
    let mimeType = "image/png";
    let base64Data = base64Image;

    const matches = base64Image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
    if (matches && matches.length === 3) {
      mimeType = matches[1];
      base64Data = matches[2];
    }

    // Access Gemini Client safely
    const ai = getAi();

    // Setup visual frame parts
    const imagePart = {
      inlineData: {
        mimeType,
        data: base64Data,
      },
    };

    const textPart = {
      text: `Identify all traffic signs inside this image. For each traffic sign detected, provide its category: Regulatory (circular), Warning (triangular), Information (rectangular), or Special (octagonal Stop or other irregular shapes). Determine its specific name/type (e.g., Stop Sign, Speed Limit 50 km/h, Yield Sign), the text visible on it, its description, and its estimated bounding box [ymin, xmin, ymax, xmax] as numbers from 0 to 100 relative to the image's layout. Give a relevant safety guideline/instruction for drivers approaching this sign. Suggest appropriate GIS coordinates (GPS latitude, longitude, and plausible road name) representing where this sign might be found (make it near San Francisco coordinates if custom, or realistic for the scene). Return the information strictly according to the format schema provided. If no traffic signs are found, return an empty detections array.`,
    };

    // Query Gemini 3.5 Flash
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        systemInstruction: "You are an advanced Real-Time Computer Vision Inference Engine for Intelligent Traffic Sign Recognition Systems. Your goal is to spot, isolate, and classify traffic signs with exceptional precision, returning strict structured JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detections: {
              type: Type.ARRAY,
              description: "List of all spotted traffic control signs and signals in the image.",
              items: {
                type: Type.OBJECT,
                properties: {
                  signType: {
                    type: Type.STRING,
                    description: "Explicit classification name, e.g. 'Stop Sign', 'Speed Limit 50 km/h', 'No Left Turn warning'.",
                  },
                  category: {
                    type: Type.STRING,
                    enum: ["Regulatory", "Warning", "Information", "Special"],
                    description: "Sign regulatory standard categorization.",
                  },
                  confidence: {
                    type: Type.NUMBER,
                    description: "Model probability/confidence from 0.0 to 1.0.",
                  },
                  textSeen: {
                    type: Type.STRING,
                    description: "Exact text lettering printed on the sign face, if any.",
                  },
                  description: {
                    type: Type.STRING,
                    description: "Contextual and visual summary of the sign purpose.",
                  },
                  gisLocation: {
                    type: Type.OBJECT,
                    properties: {
                      lat: { type: Type.NUMBER, description: "Plausible/derived Latitude." },
                      lng: { type: Type.NUMBER, description: "Plausible/derived Longitude." },
                      roadName: { type: Type.STRING, description: "Identified roadway name." },
                    },
                    required: ["lat", "lng", "roadName"],
                  },
                  safetyInstructions: {
                    type: Type.STRING,
                    description: "Defensive driving advice for drivers encountering this specific traffic sign.",
                  },
                  boundingBox: {
                    type: Type.ARRAY,
                    items: { type: Type.NUMBER },
                    description: "Approximate coordinates formatted as [ymin, xmin, ymax, xmax] as percentage from 0 to 100.",
                  },
                },
                required: [
                  "signType",
                  "category",
                  "confidence",
                  "description",
                  "gisLocation",
                  "safetyInstructions",
                ],
              },
            },
          },
          required: ["detections"],
        },
      },
    });

    const elapsed = Date.now() - startTime;
    let resultText = response.text || "{}";
    
    // Parse response
    let jsonResult;
    try {
      jsonResult = JSON.parse(resultText);
    } catch (pe) {
      console.error("Failed to parse Gemini response as JSON:", resultText);
      throw pe;
    }

    res.json({
      detections: jsonResult.detections || [],
      inferenceTimeMs: elapsed,
    });
  } catch (error: any) {
    console.error("Traffic Sign Recognition error:", error);
    res.status(500).json({
      error: error.message || "An error occurred during sign detection.",
    });
  }
});

// Configure Vite integration or static serving
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode: Mount Vite as middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Joined Vite middleware layer for development module");
  } else {
    // Production Mode: Serve built static files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static file builds out of: " + distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Intelligent TSR Server successfully running on port ${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to bootstrap full stack server application:", err);
});
