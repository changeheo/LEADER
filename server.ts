import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

// In-memory data store for consultations
// In a real app, this would be a database like Firestore or PostgreSQL
interface Consultation {
  id: string;
  timestamp: string;
  issue: string;
  advice: string;
  category: '업무' | '관계' | '리더십' | '자기관리' | '기타';
  rating?: number;
}

let consultationHistory: Consultation[] = [];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API: Submit rating
  app.post("/api/rate", (req, res) => {
    const { id, rating } = req.body;
    const consultation = consultationHistory.find(c => c.id === id);
    if (consultation) {
      consultation.rating = rating;
      return res.json({ success: true, consultation });
    }
    res.status(404).json({ error: "Consultation not found" });
  });

  // API: Get leadership advice and save it
  app.post("/api/consult", async (req, res) => {
    try {
      const { issue } = req.body;
      if (!issue) {
        return res.status(400).json({ error: "No issue provided" });
      }

      const prompt = `당신은 지치고 번아웃된 팀 리더들을 위한 '마음의 안식처' 전문 심리 상담가입니다. 
현재 리더가 털어놓은 고민: "${issue}"

다음 두 가지 작업을 수행해 주세요:
1. 상담 편지 작성: 리더의 고충을 공감하고 위로하며, 구체적인 치유 제안을 포함한 따뜻한 편지를 작성하세요.
2. 스트레스 분류: 이 고민이 가장 관련 깊은 카테고리 하나를 다음 중 선택하세요: ['업무', '관계', '리더십', '자기관리', '기타'].

출력 형식은 다음과 같은 JSON이어야 합니다:
{
  "advice": "상담 편지 내용...",
  "category": "선택한 카테고리"
}

응답은 순수 JSON 형식으로만 해주세요 (마크다운 코드 블록 제외).`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt
      });
      
      let result;
      try {
        const cleanText = response.text.replace(/```json|```/g, "").trim();
        result = JSON.parse(cleanText);
      } catch (e) {
        console.error("JSON Parsing Error:", e);
        result = { advice: response.text, category: '기타' };
      }

      const newConsult: Consultation = {
        id: Math.random().toString(36).substring(7),
        timestamp: new Date().toISOString(),
        issue,
        advice: result.advice,
        category: result.category || '기타'
      };

      consultationHistory.unshift(newConsult);

      res.json(newConsult);
    } catch (error) {
      console.error("AI Consultation Error:", error);
      res.status(500).json({ error: "Failed to generate advice" });
    }
  });

  // API: Get daily affirmation
  app.get("/api/affirmation", async (req, res) => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "팀 리더를 위한 오늘의 짧고 강렬한 긍정 확언(Affirmation) 한 문장을 한국어로 작성해 주세요. 문장만 딱 한 줄 출력해 주세요."
      });
      res.json({ affirmation: response.text });
    } catch (error) {
       console.error("AI Affirmation Error:", error);
       res.status(500).json({ error: "Failed to get affirmation" });
    }
  });

  // API: Get history
  app.get("/api/history", (req, res) => {
    res.json(consultationHistory);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Correct paths for Express v4
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
