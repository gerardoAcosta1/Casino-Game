// utils/slotMath.js
// Funciones matemáticas para generar grids, aplicar patrones de premios y validar líneas

import { SYMBOLS, LINE_PATTERNS, PAYTABLE } from "./slotConfig";

/**
 * Genera una lista de símbolos para un carrete (usada en la animación)
 * Mantiene proporciones según weight (rareza)
 */
export const generateSymbols = () => {
  const symbolsPerReel = 30;
  const pool = [];

  SYMBOLS.forEach(s => {
    for (let i = 0; i < s.weight; i++) {
      pool.push(s);
    }
  });

  return Array.from({ length: symbolsPerReel }, () =>
    pool[Math.floor(Math.random() * pool.length)]
  );
};

/**
 * Convierte un grid 5x5 en reels (columnas)
 * Grid[row][col] → Reels[col][row]
 */
export const gridToReels = (grid) => {
  const reels = [];
  for (let col = 0; col < grid[0].length; col++) {
    const column = [];
    for (let row = 0; row < grid.length; row++) {
      column.push(grid[row][col]);
    }
    reels.push(column);
  }
  return reels;
};

/**
 * Genera un grid 5x5 LIMPIO (sin premios)
 * Bloqueea patrones para evitar near misses accidentales
 */
export const generateLossGrid = (cols = 5, rows = 5) => {
  const grid = Array.from({ length: rows }, () => Array(cols).fill(null));

  const rareThreshold = 20;
  const rareSymbols = SYMBOLS.filter(s => s.weight <= rareThreshold);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const pool = [];
      SYMBOLS.forEach(s => {
        for (let i = 0; i < s.weight; i++) pool.push(s);
      });
      grid[row][col] = pool[Math.floor(Math.random() * pool.length)];
    }
  }

  return breakPatternInThirdColumn(grid);
};

/**
 * Bloquea símbolos en columna 2 si ya aparecen en columnas 0 y 1
 * Evita near misses accidentales en grids "perdedores"
 */
export const breakPatternInThirdColumn = (grid) => {
  if (!grid || grid.length === 0 || grid[0].length < 3) return grid;

  const numRows = grid.length;
  const col0Ids = new Set(grid.map(row => row[0].id));
  const col1Ids = new Set(grid.map(row => row[1].id));
  const forbidden = new Set([...col0Ids].filter(id => col1Ids.has(id)));

  const allowedSymbols = SYMBOLS.filter(s => !forbidden.has(s.id));
  const newGrid = grid.map(row => [...row]);

  for (let row = 0; row < numRows; row++) {
    const cell = newGrid[row][2];
    if (forbidden.has(cell.id) && allowedSymbols.length > 0) {
      const randomIndex = Math.floor(Math.random() * allowedSymbols.length);
      newGrid[row][2] = allowedSymbols[randomIndex];
    }
  }

  return newGrid;
};

/**
 * Aplica un NEAR MISS: 2 símbolos iguales al inicio, rompe en columna 2
 * Crea tensión visual sin dar premio
 */
export const applyNearMiss = (grid, activeLines, nearLineIndexRef) => {
  const bigSymbols = SYMBOLS.filter(s => s.weight <= 20);
  if (bigSymbols.length === 0) return grid;

  const bigSymbol = bigSymbols[Math.floor(Math.random() * bigSymbols.length)];
  const lines = LINE_PATTERNS.slice(0, activeLines);
  const lineIndex = nearLineIndexRef?.current % lines?.length;
  const line = lines[lineIndex];
  nearLineIndexRef.current++;

  const newGrid = grid.map(row => [...row]);

  // Coloca 2 símbolos iguales
  newGrid[line[0]][0] = bigSymbol;
  newGrid[line[1]][1] = bigSymbol;

  // Rompe SIEMPRE en columna 2
  const forbidden = bigSymbol.id;
  const allowed = SYMBOLS.filter(s => s.id !== forbidden);
  newGrid[line[2]][2] = allowed[Math.floor(Math.random() * allowed.length)];

  // Blindaje: asegura que no hay otros premios en líneas activas
  LINE_PATTERNS.slice(0, activeLines).forEach(pattern => {
    const symbols = pattern.map((r, c) => newGrid[r][c]);
    if (evaluateLine(symbols, 1, PAYTABLE) > 0) {
      const breakCol = pattern.length - 1;
      const row = pattern[breakCol];
      const safe = SYMBOLS.filter(s => s.id !== symbols[0].id);
      newGrid[row][breakCol] = safe[Math.floor(Math.random() * safe.length)];
    }
  });

  return {
    grid: newGrid,
    nearLineIndex: lineIndex
  };
};

/**
 * HELPER: Elige un símbolo según rango de pago
 */
const pickSymbolByPayRange = (minPay, maxPay, length = 3) => {
  const candidates = SYMBOLS.filter(s => {
    const pay = PAYTABLE[s.id]?.[length] || 0;
    return pay >= minPay && pay <= maxPay;
  });

  if (candidates.length === 0) return SYMBOLS[0];
  return candidates[Math.floor(Math.random() * candidates.length)];
};

/**
 * HELPER: Elige una línea aleatoria entre las activas
 */
const randomLine = (activeLines) => {
  const lines = LINE_PATTERNS.slice(0, activeLines);
  return lines[Math.floor(Math.random() * lines.length)];
};

/**
 * SMALL WIN: 3 símbolos, pago ~5-15
 */
export const applySmallWin = (grid, activeLines) => {
  const length = 3;
  const symbol = pickSymbolByPayRange(5, 15, length);
  const newGrid = grid.map(row => [...row]);

  const linePattern = randomLine(activeLines);
  for (let col = 0; col < length; col++) {
    newGrid[linePattern[col]][col] = symbol;
  }

  return { newGrid };
};

/**
 * MIDDLE WIN: 4-5 símbolos, pago ~20-50
 */
export const applyMiddleWin = (grid, activeLines) => {
  const length = Math.random() < 0.5 ? 4 : 5;
  const symbol = pickSymbolByPayRange(20, 50, length);
  const newGrid = grid.map(row => [...row]);

  const linePattern = randomLine(activeLines);
  for (let col = 0; col < length; col++) {
    newGrid[linePattern[col]][col] = symbol;
  }

  return { newGrid };
};

/**
 * BIG WIN: 3-5 símbolos, pago ~50-100
 */
export const applyBigWin = (grid, activeLines) => {
  const length = Math.floor(Math.random() * 3) + 3;
  const symbol = pickSymbolByPayRange(50, 100, length);
  const newGrid = grid.map(row => [...row]);

  const linePattern = randomLine(activeLines);
  for (let col = 0; col < length; col++) {
    newGrid[linePattern[col]][col] = symbol;
  }

  return { newGrid };
};

/**
 * JACKPOT: 3-5 símbolos, pago ~200-400
 */
export const applyJackpot = (grid, activeLines) => {
  const length = Math.floor(Math.random() * 3) + 3;
  const symbol = pickSymbolByPayRange(200, 400, length);
  const newGrid = grid.map(row => [...row]);

  const linePattern = randomLine(activeLines);
  for (let col = 0; col < length; col++) {
    newGrid[linePattern[col]][col] = symbol;
  }

  return { newGrid };
};

/**
 * FAKE WIN: Muestra un premio en una línea INACTIVA (el jugador no la pagó)
 * Efecto psicológico: "Casi ganas si hubieras pagado esa línea"
 */
export const applyFakeWinOnInactiveLine = (grid, activeLines) => {
  const newGrid = grid.map(r => [...r]);
  const inactiveLines = LINE_PATTERNS.slice(activeLines);

  if (inactiveLines.length === 0) return newGrid;

  const linePattern = inactiveLines[Math.floor(Math.random() * inactiveLines.length)];
  const randomSymbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];

  // Coloca 4 símbolos iguales
  for (let col = 0; col < 4; col++) {
    newGrid[linePattern[col]][col] = randomSymbol;
  }

  // Rompe en columna 4
  const differentSymbols = SYMBOLS.filter(s => s.id !== randomSymbol.id);
  const breakerSymbol = differentSymbols[Math.floor(Math.random() * differentSymbols.length)];
  newGrid[linePattern[4]][4] = breakerSymbol;

  return newGrid;
};

/**
 * Evalúa una línea completa y calcula el premio
 * Devuelve 0 si no hay premio
 * 
 * */
export const evaluateLine = (symbolsInLine, betPerLine, paytable) => {
  if (!symbolsInLine || symbolsInLine.length === 0) return 0;

  const first = symbolsInLine[0];
  if (!first || !first.id) return 0;

  let count = 1;
  for (let i = 1; i < symbolsInLine.length; i++) {
    const sym = symbolsInLine[i];
    // Si no hay símbolo o no coincide, paramos
    if (!sym || sym.id !== first.id) break;
    count++;
  }

  const rewards = paytable[first.id];
  const payout = rewards?.[count] || 0;
  
  console.log(`Línea: ${first.id} x${count} = $${payout * betPerLine}`); // Debug
  
  return payout * betPerLine;
};