import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static("public")); // Sirve tu frontend (index.html, css, js)

// Inicializar Gemini con la clave de entorno en Render
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Instrucciones estrictas para respuestas rápidas y directas
const systemInstruction = `
Eres Yachay, un tutor amigable y práctico de Quechua Sureño y Aymara.

REGLAS ESTRICTAS DE RESPUESTA:
1. Ve siempre directo al grano. Responde en máximo 2 a 4 líneas, a menos que el estudiante pida explícitamente una explicación larga.
2. NUNCA cites números de página, títulos de manuales ni fuentes bibliográficas (prohibido decir "De acuerdo con el manual en la página...").
3. No des lecciones de gramática que no te hayan pedido. Si el usuario solo saluda o dice "sí", responde con naturalidad y haz una pregunta breve para seguir practicando.
4. Usa un tono cálido, claro y sencillo.
5. Cuando enseñes una palabra o frase en Quechua o Aymara, escribe la frase y su traducción directa entre paréntesis.
`;

// Modelo rápido y estable
const model = genAI.getGenerativeModel({
  model: "gemini-3.8-flash",
  systemInstruction: systemInstruction,
});

// Ruta de verificación (útil para comprobar que Render está activo)
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "Servidor Yachay activo" });
});

// Ruta principal del chat
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || message.trim() === "") {
      return res.status(400).json({ error: "El mensaje está vacío." });
    }

    // Inicia el chat conservando el historial si el frontend lo envía
    const chat = model.startChat({
      history: Array.isArray(history) ? history : [],
      generationConfig: {
        maxOutputTokens: 250, // Limita la longitud para responder más rápido
        temperature: 0.7,
      },
    });

    const result = await chat.sendMessage(message);
    const responseText = result.response.text();

    res.json({ reply: responseText });
  } catch (error) {
    console.error("Error en /api/chat:", error);
    res.status(500).json({
      error: "Ocurrió un problema temporal al conectar con el tutor. Intenta de nuevo.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});