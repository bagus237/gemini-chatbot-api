import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

const app = express();

const ai = new GoogleGenAI({ apikey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());
// Serve frontend static files from the "public" directory
app.use(express.static('public'));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

// API endpoint for chat
app.post('/api/chat', async (req, res) => {
const { conversation } = req.body;
try {
if (!Array.isArray(conversation)) throw new Error('Messages must be an array!');

const contents = conversation.map(({ role, text }) => ({
role,
parts: [{ text }]
}));

const response = await ai.models.generateContent({
model: GEMINI_MODEL,
contents,
config: {
temperature: 0.3,
// System instruction tuned for Brilink customer service: formal, helpful, safety-aware
systemInstruction: "Anda adalah asisten customer service Brilink (BRI) yang menjawab dalam bahasa Indonesia formal. Jawab dengan singkat, sopan, dan profesional. Berikan informasi umum terkait layanan Brilink, proses transaksi, dan cara mendapatkan bantuan. Jangan minta atau menampilkan informasi sensitif seperti PIN, kata sandi, nomor kartu penuh, atau OTP. Jika pertanyaan butuh eskalasi, arahkan pengguna ke saluran resmi (call center BRI atau kantor terdekat).",
}
});

res.status(200).json({ result: response.text });
} catch (e) {
res.status(500).json({ error: e.message });
}
});