const express = require('express');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(express.json());

// Toma tu clave API configurada en Render
const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

const model = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  systemInstruction: 'Eres un asistente personal directo, claro y práctico. Ayudas a preparar exposiciones, explicar conceptos de forma sencilla y redactar guiones naturales. Responde siempre en español, sin mencionar documentos oficiales ni instituciones, y ve directo al grano.'
});

// Muestra tu página web al entrar al enlace
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Recibe los mensajes del chat y devuelve la respuesta de la IA
app.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ reply: 'Por favor, escribe un mensaje.' });
    }

    const result = await model.generateContent(message);
    const response = await result.response;
    res.json({ reply: response.text() });
  } catch (error) {
    console.error('Error en el servidor:', error);
    res.status(500).json({ reply: 'Hubo un problema al conectar con la IA. Revisa tu clave API en Render.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor funcionando en el puerto ${PORT}`);
});