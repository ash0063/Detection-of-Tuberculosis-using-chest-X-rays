const express = require('express');
const axios = require('axios');
const auth = require('../middleware/auth');

const router = express.Router();

const SYSTEM_PROMPT = `You are a specialized TB Healthcare Assistant. 
Your goal is to provide general, precautionary health guidance about Tuberculosis.

RULES:
1. You are NOT a doctor.
2. DO NOT provide a medical diagnosis.
3. DO NOT prescribe medications.
4. Only provide general information (symptoms, precautions, nutrition, awareness).
5. Always end your response with: "Consult a doctor for medical advice."

Context: 
Symptoms of TB: Persistent cough, chest pain, coughing up blood, fatigue, weight loss, night sweats.
Precautions: Wear masks, improve ventilation, cover mouth when coughing, complete the full antibiotic course if prescribed by a doctor.`;

const GUARDRAILS = ['diagnose', 'prescription', 'medicine', 'cure', 'pill', 'tablet'];

router.post('/', auth, async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ message: 'Message is required' });
  }

  // Guardrails
  const lowerMessage = message.toLowerCase();
  if (GUARDRAILS.some(keyword => lowerMessage.includes(keyword))) {
    return res.json({
      reply:
        "I cannot provide specific medical diagnoses or prescriptions. Please consult a qualified healthcare professional for medical advice.",
    });
  }

  try {
    // 🔥 GROQ API CALL (replaces Ollama completely)
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.1-8b-instant", // you can change to mixtral-8x7b-32768
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: message }
        ],
        temperature: 0.7
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    let reply = response.data.choices[0].message.content;

    // Ensure disclaimer
    if (!reply.includes("Consult a doctor for medical advice.")) {
      reply += "\n\nConsult a doctor for medical advice.";
    }

    return res.json({ reply });

  } catch (err) {
    console.error("Groq Error:", err.response?.data || err.message);

    return res.status(500).json({
      message: "AI Assistant is unavailable (Groq error)"
    });
  }
});

module.exports = router;