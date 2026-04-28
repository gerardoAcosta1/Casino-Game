// hooks/useSlotMachine.js
import { useState, useRef, useEffect } from "react";
import {
  REELS,
  COST_PER_LINE,
  PAYTABLE,
  LINE_PATTERNS
} from "../../utils/slotConfig";
import { createCasinoEngine } from "../../utils/casinoEngine";
import {
  generateSymbols,
  evaluateLine,
  applyNearMiss,
  gridToReels,
  generateLossGrid,
  applySmallWin,
  applyMiddleWin,
  applyBigWin,
  applyJackpot,
  applyFakeWinOnInactiveLine
} from "../../utils/slotMath";
import { actualizarBalance } from "../../services/casinoApi";

const SYMBOL_HEIGHT = 100;
const VISIBLE_ROWS = 5;
const SPIN_SPEED = 20;
const MIN_BET = 0.1;

/**
 * Hook principal del slot machine
 * Maneja: spinning, betting, results, animations
 */
export function useSlotMachine(userId, initialBalance) {
  // ============ CASINO ENGINE ============
  const casinoRef = useRef(null);
  if (!casinoRef.current) {
    casinoRef.current = createCasinoEngine();
  }
  const casino = casinoRef.current;

  // ============ REELS & VISUALS ============
  const [reels, setReels] = useState(
    Array.from({ length: REELS }, () => ({
      symbols: generateSymbols(),
      spinning: false,
      offset: 0
    }))
  );

  // ============ GAME STATE ============
  const [balance, setBalance] = useState(Number(initialBalance) || 100);
  const [activeLines, setActiveLines] = useState(1);
  const [betPerLine, setBetPerLine] = useState(COST_PER_LINE);
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState(null);
  const [consola, setConsola] = useState(null);

  // ============ WIN STATE ============
  const [winningLines, setWinningLines] = useState([]);
  const [smallWinLines, setSmallWinLines] = useState([]);
  const [bigWinLines, setBigWinLines] = useState([]);
  const [nearWinRows, setNearWinRows] = useState([]);
  const [previewLines, setPreviewLines] = useState([]);
  const [isSpinning, setIsSpinning] = useState(false);


  // ============ INTERNAL REFS ============
  const finalGridRef = useRef(null);
  const rafRef = useRef([]);
  const stopTimersRef = useRef([]);
  const nearLineIndexRef = useRef(0);
  const previewTimerRef = useRef(null);

  const spinCtrlRef = useRef({
    active: false,
    stopRequested: Array(REELS).fill(false),
    stopped: Array(REELS).fill(false),
    stoppedCount: 0
  });

  // ============ HELPERS: CLEANUP ============
  const clearRAF = () => {
    rafRef.current.forEach(id => id && cancelAnimationFrame(id));
    rafRef.current = [];
  };

  const clearStopTimers = () => {
    stopTimersRef.current.forEach(t => clearTimeout(t));
    stopTimersRef.current = [];
  };

  useEffect(() => clearRAF, []);

  // ============ API: BETTING ============
  const maxAllowedBet = Math.max(MIN_BET, balance / activeLines);

  const increaseBet = () => {
    setBetPerLine(prev => Math.min(prev + 0.1, maxAllowedBet));
  };

  const decreaseBet = () => {
    setBetPerLine(prev => Math.max(prev - 0.1, MIN_BET));
  };

  useEffect(() => {
    if (balance > 0) {
      setBetPerLine(prev => Math.min(prev, maxAllowedBet));
    }
  }, [maxAllowedBet, balance]);

  // ============ API: LINES ============
  const addLine = () => {
    if (reels[0].spinning) return;

    setActiveLines(l => {
      const newLines = Math.min(l + 1, 20);

      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
      setPreviewLines([...Array(newLines).keys()]);

      previewTimerRef.current = setTimeout(() => {
        setPreviewLines([]);
        previewTimerRef.current = null;
      }, 1000);

      return newLines;
    });
  };

  const removeLine = () => {
    if (reels[0].spinning) return;

    setActiveLines(l => {
      const newLines = Math.max(l - 1, 1);

      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
      setPreviewLines([...Array(newLines).keys()]);

      previewTimerRef.current = setTimeout(() => {
        setPreviewLines([]);
        previewTimerRef.current = null;
      }, 1000);

      return newLines;
    });
  };

  // ============ API: DATABASE ============
  const descontarApuesta = async (idUsuario, montoApuesta) => {
  return await actualizarBalance(idUsuario, montoApuesta);
};

  // ============ GAME LOGIC: DECIDE OUTCOME ============
  const decideSalida = () => {
    const currentBetValue = Number(betPerLine * activeLines);
    let mode = casino.decideOutcome(currentBetValue, activeLines, balance, false);
    setMode(mode);

    let grid = generateLossGrid();
    setConsola(casino.state);

    // Aplicar visual según mode
    if (mode === "smallWin") {
      grid = applySmallWin(grid, activeLines).newGrid;
    } else if (mode === "middleWin") {
      grid = applyMiddleWin(grid, activeLines).newGrid;
    } else if (mode === "bigWin") {
      grid = applyBigWin(grid, activeLines).newGrid;
    } else if (mode === "jackpot") {
      grid = applyJackpot(grid, activeLines).newGrid;
    } else if (mode === "near") {
      const result = applyNearMiss(grid, activeLines, nearLineIndexRef);
      grid = result.grid;
    } else if (mode === "showMissedPrize") {
      grid = applyFakeWinOnInactiveLine(grid, activeLines);
      mode = "allDifferent";
    }

    return { mode, grid };
  };

  // ============ ANIMATION: REEL SPIN ============
  const animateReel = (index) => {
    if (rafRef.current[index]) cancelAnimationFrame(rafRef.current[index]);

    let speed = 7;
    const step = () => {
      setReels(prev => {
        const next = [...prev];
        const reel = next[index];
        
        if (!reel.spinning) return prev;

        let offset = reel.offset + speed;
        if (offset >= SYMBOL_HEIGHT) {
          offset = 0;
          const [first, ...rest] = reel.symbols;
          next[index] = { ...reel, symbols: [...rest, first], offset };
        } else {
          next[index] = { ...reel, offset };
        }

        return next;
      });

      if (speed < SPIN_SPEED) speed += 0.5;
      rafRef.current[index] = requestAnimationFrame(step);
    };

    rafRef.current[index] = requestAnimationFrame(step);
  };

  // ============ ANIMATION: REEL STOP ============
  const executeStop = (index) => {
    const ctrl = spinCtrlRef.current;
    if (ctrl.stopped[index]) return;

    ctrl.stopped[index] = true;
    ctrl.stoppedCount++;

    if (rafRef.current[index]) {
      cancelAnimationFrame(rafRef.current[index]);
      rafRef.current[index] = null;
    }

    const BOUNCE = 15;
    setReels(prev => {
      const next = [...prev];
      next[index] = { ...next[index], offset: BOUNCE };
      return next;
    });

    requestAnimationFrame(() => {
      setReels(prev => {
        const next = [...prev];
        const finalColumn = gridToReels(finalGridRef.current)[index];
        const newSymbols = [...next[index].symbols];

        for (let i = 0; i < VISIBLE_ROWS; i++) {
          newSymbols[i] = finalColumn[i];
        }

        next[index] = {
          ...next[index],
          symbols: newSymbols,
          offset: 0,
          spinning: false
        };
        return next;
      });
    });
  };

  const requestStop = (index) => {
    const ctrl = spinCtrlRef.current;
    if (!ctrl.active) return;
    ctrl.stopRequested[index] = true;
  };

  // ============ CONTROL LOOP: MAESTRO ============
  const controlLoop = async () => {
    const ctrl = spinCtrlRef.current;
    if (!ctrl.active) return;

    // Ejecutar stops solicitados
    ctrl.stopRequested.forEach((req, i) => {
      if (req && !ctrl.stopped[i]) executeStop(i);
    });

    // Todos los reels parados
    if (ctrl.stoppedCount === REELS) {
      ctrl.active = false;

      setTimeout(async () => {
        setIsSpinning(false);

        const grid = finalGridRef.current;
        let totalWin = 0;
        let winningLinesArr = [];
        let smallWinLinesArr = [];
        let bigWinLinesArr = [];
        let modeToShow = mode;

        LINE_PATTERNS.slice(0, activeLines).forEach((pattern, i) => {
          const symbols = pattern.map((r, c) => grid[r][c]);
          const win = evaluateLine(symbols, betPerLine, PAYTABLE);

          if (win > 0) {
            totalWin += win;
            winningLinesArr.push(i);

            if (win <= 15) smallWinLinesArr.push(i);
            else if (win >= 20) {
              bigWinLinesArr.push(i);
              modeToShow = "bigWin";
            }
          }
        });
        console.log(`🎰 TOTAL WIN FINAL: $${totalWin}`);


        if (modeToShow === "normal" && smallWinLinesArr.length > 0) {
          modeToShow = "smallWin";
        }

        setWinningLines(winningLinesArr);
        setSmallWinLines(smallWinLinesArr);
        setBigWinLines(bigWinLinesArr);

        // Near Miss visual
        if (mode === "near") {
          const index = activeLines === 1 ? 0 : (nearLineIndexRef.current - 1) % activeLines;
          const nearLine = LINE_PATTERNS[index];
          const nearRows = nearLine.reduce((acc, row, col) => {
            acc[col] = row;
            return acc;
          }, {});

          setNearWinRows(nearRows);
          setTimeout(() => setNearWinRows({}), 2000);
        }

        // Actualizar balance
        if (totalWin > 0) {
          const balance = await descontarApuesta(userId, totalWin);
          setBalance(prev => Number((balance.balance).toFixed(2)));
          setMessage(`GANASTE $${totalWin.toFixed(2)}`);
        } else {
          setMessage("");
        }

        casino.registerResult(totalWin);
      }, 120);

      return;
    }

    requestAnimationFrame(controlLoop);
  };

  // ============ API: SPIN (MAIN) ============
  const spin = async () => {
  if (isSpinning) return;  // ← Así valida el estado real

    const totalBet = betPerLine * activeLines;
    if (balance < totalBet || balance === 0) {
      setMessage("SALDO INSUFICIENTE");
      return;
    }

    const resultadoApuesta = await descontarApuesta(userId, -totalBet);
    if (!resultadoApuesta) {
      setMessage("ERROR DE CONEXIÓN - INTENTE DE NUEVO");
      return;
    }

    // Prepare spin
    setReels(prev => prev.map(reel => ({ ...reel, spinning: true, offset: 0 })));
    setBalance(Number(resultadoApuesta.balance.toFixed(2)));

    clearRAF();
    clearStopTimers();
    stopTimersRef.current = [];

    setWinningLines([]);
    setNearWinRows([]);
    setMessage("");

    spinCtrlRef.current = {
      active: true,
      stopRequested: Array(REELS).fill(false),
      stopped: Array(REELS).fill(false),
      stoppedCount: 0
    };

    // Decide outcome
    const { mode: decidedMode, grid } = decideSalida();
    setMode(decidedMode);
    finalGridRef.current = grid;

    // Start animation
    requestAnimationFrame(() => {
      reels.forEach((_, i) => {
        animateReel(i);
        stopTimersRef.current[i] = setTimeout(
          () => requestStop(i),
          1200 + i * 400
        );
      });

      requestAnimationFrame(controlLoop);
    });
  };

  // ============ API: TEST ============
  const testSlotEngine = () => {
    const result = casino.decideOutcome(betPerLine * activeLines, activeLines, balance, true);
    console.log("Test Result:", result);
  };

  // ============ RETURN ============
  return {
    reels,
    balance,
    message,
    activeLines,
    totalBet: (betPerLine * activeLines).toFixed(2),
    betPerLine,
    increaseBet,
    decreaseBet,
    winningLines,
    smallWinLines,
    bigWinLines,
    addLine,
    removeLine,
    spin,
    requestStop,
    previewLines,
    nearWinRows,
    mode,
    consola,
    testSlotEngine
  };
}