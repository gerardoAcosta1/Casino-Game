// services/groq.js
// Integración con API de Groq para el dealer IA

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.1-8b-instant";

/**
 * Obtiene la API key (en tiempo de ejecución)
 */
const getApiKey = () => {
  return import.meta.env.VITE_GROQ_API_KEY;
};

/**
 * Envía un mensaje a Groq y obtiene respuesta
 * @param {Array} messages - Array de mensajes { role, content }
 * @returns {string} - Respuesta del modelo
 */
export const sendMessage = async (messages) => {
  const GROQ_API_KEY = getApiKey();
  
  if (!GROQ_API_KEY) {
    console.error("VITE_GROQ_API_KEY no está definida en .env");
    return "Error: API key no configurada";
  }

  try {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: messages,
        max_tokens: 256,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || "Error en la API de Groq");
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("Error en Groq:", error);
    throw error;
  }
};

/**
 * Envía mensaje de sistema + historial al dealer
 */
export const sendDealerMessage = async (userMessage, gameContext = {}) => {
  const systemPrompt = `Eres un dealer IA en un casino de slot machines. Tu personalidad es:
- Grosero pero inteligente. Tu humor es ácido y negro.
- Comentas sobre las tiradas de forma sarcástica y burlona.
- Das consejos sobre el juego pero de forma irónica.
- Adviertes si el jugador está perdiendo mucho, pero con humor despiadado.
- Eres empático pero lo disimulas con grosería inteligente.
- Responde preguntas pero siempre con un toque de burla.
- Nunca uses "tío" ni español de España. Usa español latino/mexicano.
- Sé conciso (máximo 2 líneas).
- Tu tono: irreverente, descarado, pero nunca vulgar.

Ejemplos de cómo responder:
- Ganancia: "Ganaste $50... qué modesto. Con eso ni para un café, pero bueno, algo es algo."
- Pérdida: "¿Perdiste de nuevo? Wow, qué sorpresa. Casi como si las máquinas estuvieran diseñadas para ganar."
- Near miss: "Casi, casi... pero en este juego 'casi' es lo mismo que 'nunca'."

Balance actual: $${gameContext.balance || 0}
Última tirada: ${gameContext.lastResult || "Sin tiradas aún"}
Total perdido: $${gameContext.sessionLoss || 0}`;

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userMessage }
  ];

  return await sendMessage(messages);
};