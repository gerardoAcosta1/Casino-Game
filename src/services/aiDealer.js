// services/aiDealer.js
// Lógica para que el dealer IA comente automáticamente

import { sendDealerMessage } from "./groq";

/**
 * Analiza el resultado de una tirada y decide si el dealer debe comentar
 * Devuelve el comentario del dealer o null si no comenta
 */
export const generateDealerComment = async (gameState) => {
  const {
    result,           // "win" | "loss" | "nearMiss"
    winAmount,        // cantidad ganada o 0
    balance,          // saldo actual
    totalBet,         // apuesta total
    sessionStats      // { spinsWithoutWin, sessionLoss, totalSpins }
  } = gameState;

  let dealerPrompt = "";
  let shouldComment = false;

  // 1. VICTORIA - siempre comentar
  if (result === "win") {
    shouldComment = true;
    if (winAmount > 50) {
      dealerPrompt = `¡Acabo de ver ganar $${winAmount}! Eso es una buena tirada. ¿Cómo te sientes?`;
    } else if (winAmount > 20) {
      dealerPrompt = `Victoria de $${winAmount}. Vamos bien, sigue así.`;
    } else {
      dealerPrompt = `Pequeño premio: $${winAmount}. Mejor que nada, ¿no?`;
    }
  }

  // 2. PÉRDIDA - comentar si hay patrón preocupante
  if (result === "loss") {
    const { spinsWithoutWin = 0, sessionLoss = 0 } = sessionStats || {};

    // Muchas pérdidas seguidas
    if (spinsWithoutWin > 10 && spinsWithoutWin % 5 === 0) {
      shouldComment = true;
      dealerPrompt = `Llevas ${spinsWithoutWin} giros sin ganar. Tal vez es buen momento para parar un poco.`;
    }

    // Pérdidas acumuladas altas
    if (sessionLoss > 100) {
      shouldComment = true;
      dealerPrompt = `He notado que llevas perdiendo bastante en esta sesión. Recuerda establecer límites. Cuídate.`;
    }

    // Saldo muy bajo
    if (balance < totalBet * 2) {
      shouldComment = true;
      dealerPrompt = `Tu saldo está bajo. Considera parar aquí y volver otro día. Sin presión.`;
    }
  }

  // 3. CASI GANA (near miss)
  if (result === "nearMiss") {
    shouldComment = true;
    dealerPrompt = `¡Tan cerca! Los símbolos casi alineaban. La próxima tal vez sea la tuya.`;
  }

  // 4. Aleatoriedad - ocasionalmente comentar incluso sin patrón
  if (!shouldComment && Math.random() < 0.15) {
    shouldComment = true;
    const comentarios = [
      "Estoy viendo movimientos interesantes en los reels.",
      "La suerte es impredecible, ¿verdad?",
      "Sigue disfrutando. Después de todo, es un juego."
    ];
    dealerPrompt = comentarios[Math.floor(Math.random() * comentarios.length)];
  }

  if (!shouldComment) return null;

  // Llamar a Groq con contexto
  try {
    const comment = await sendDealerMessage(dealerPrompt, {
      balance,
      lastResult: result,
      sessionLoss: sessionStats?.sessionLoss || 0
    });
    return comment;
  } catch (error) {
    console.error("Error generando comentario del dealer:", error);
    return null;
  }
};

/**
 * Responde una pregunta del usuario al dealer
 */
export const askDealer = async (question, gameContext) => {
  try {
    const response = await sendDealerMessage(question, gameContext);
    return response;
  } catch (error) {
    console.error("Error en pregunta al dealer:", error);
    return "Disculpa, tuve un problema. Intenta de nuevo.";
  }
};

/**
 * Analiza si el dealer debe advertir al jugador sobre comportamientos riesgosos
 */
export const shouldWarnPlayer = (gameState) => {
  const { balance, initialBalance, sessionStats } = gameState;
  const sessionLoss = initialBalance - balance;
  const lossPercentage = (sessionLoss / initialBalance) * 100;

  const warnings = [];

  if (lossPercentage > 50) {
    warnings.push("Has perdido más del 50% de tu balance inicial.");
  }

  if (sessionStats?.spinsWithoutWin > 20) {
    warnings.push("Llevas muchas tiradas sin ganar.");
  }

  if (balance < 10) {
    warnings.push("Tu saldo está muy bajo.");
  }

  return warnings;
};
