// utils/casinoEngine.js
// Motor inteligente del casino que decide resultados basándose en RTP y estadísticas

export function createCasinoEngine() {
  let state = {
    initialCapital: 1000,
    totalIn: 0,
    totalOut: 0,
    deadSpins: 0,
    targetRTP: 0.90,
    vuelta: 0,
    maxSessionPayback: 1.35,
    earlySpins: 0,
    lastDecentWinSpin: 0
  };

  /**
   * Decide el resultado de un spin basándose en:
   * - RTP actual (% del dinero devuelto)
   * - Rachas de pérdidas (incentiva premios después de 40+ giros sin ganar)
   * - Modo amable inicial (primeros 25 spins)
   * - Freno duro si se pasa el límite de payout
   */
  /*
  const decideOutcome = (currentBet, activeLines, balance, prueba = false) => {
    if (prueba) return "near";

    state.totalIn += currentBet;
    state.deadSpins++;
    state.vuelta++;
    state.earlySpins++;

    const currentRTP = state.totalIn > 0 ? state.totalOut / state.totalIn : 0;
    const rng = Math.random();

    // 🛑 FRENO DURO: Si ya pagó mucho, casi no dar premios
    if (state.totalOut >= state.totalIn * state.maxSessionPayback) {
      return "allDifferent";
    }

    // ⚠️ ALERTA RTP: Si el RTP está muy alto, reducir premios
    if (currentRTP > 0.92 || state.totalOut > state.totalIn * 1.2) {
      if (rng > 0.03) return "allDifferent";
    }

    // 🎯 MODO AMABLE (primeros 25 spins)
    const isEarly = state.earlySpins < 100;  // Más spins "amables"
const isTimeForDecent = state.deadSpins > 5;  // Menos giros sin ganar

if (isEarly || isTimeForDecent) {
  if (rng < 0.40) {  // 40% chance de ganar (era 8%)
    state.deadSpins = 0;
    state.lastDecentWinSpin = state.vuelta;
    if (rng < 0.15) return "jackpot";      // Más jackpots
    if (rng < 0.25) return "bigWin";       // Más big wins
    if (rng < 0.35) return "middleWin";
    return "smallWin";
  }
  if (rng < 0.50) return "near";  // Más near misses
}

    // 📊 MODO NORMAL (después del inicio o sin rachas)
    if (state.deadSpins > 15 || balance < currentBet * 2) {
      if (rng < 0.20) return "near";
      if (rng < 0.28) return "smallWin";
      return "allDifferent";
    }

    // 🎰 PREMIOS RAROS (a largo plazo)
    if (rng < 0.0004) return "jackpot";
    if (rng < 0.0015) return "middleWin";
    if (rng < 0.008) return "smallWin";
    if (rng < 0.14) return "near";

    return "allDifferent";
  };
*/
  /**
   * Registra el resultado de un spin
   * Actualiza estadísticas para próximas decisiones
   */

  const decideOutcome = (currentBet, activeLines, balance, prueba = false) => {
  if (prueba) return "near";

  state.totalIn += currentBet;
  state.deadSpins++;
  state.vuelta++;
  state.earlySpins++;

  // 🎯 MODO DEMO - CASI SIEMPRE GANAR
  const rng = Math.random();

  // 90% de probabilidad de ganar algo
  if (rng < 0.40) {
    state.deadSpins = 0;
    state.lastDecentWinSpin = state.vuelta;

    // Distribuir tipos de gane
    if (rng < 0.10) return "jackpot";        // 10% jackpot
    if (rng < 0.25) return "bigWin";         // 15% big win
    if (rng < 0.50) return "middleWin";      // 25% middle win
    if (rng < 0.75) return "smallWin";       // 25% small win
    return "near";                            // 15% near miss (que se vea ganador)
  }

  // Solo 10% de probabilidad de perder
  if (rng < 0.95) return "near";
  return "allDifferent";
};
  const registerResult = (winAmount) => {
    state.totalOut += winAmount;
    if (winAmount > 0) {
      state.deadSpins = 0;
      state.lastDecentWinSpin = state.vuelta;
    }
  };

  /**
   * Resetea el estado del motor (para nueva sesión)
   */
  const reset = () => {
    state = {
      initialCapital: 1000,
      totalIn: 0,
      totalOut: 0,
      deadSpins: 0,
      targetRTP: 0.90,
      vuelta: 0,
      maxSessionPayback: 1.35,
      earlySpins: 0,
      lastDecentWinSpin: 0
    };
  };

  return {
    state,
    decideOutcome,
    registerResult,
    reset
  };
}