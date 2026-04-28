import s1 from "../assets/symbols/s1.png";
import s2 from "../assets/symbols/s2.png";
import s3 from "../assets/symbols/s3.png";
import s4 from "../assets/symbols/s4.png";
import s5 from "../assets/symbols/s5.png";
import s6 from "../assets/symbols/s6.png";
import s7 from "../assets/symbols/s7.png";
import s8 from "../assets/symbols/s8.png";
import s9 from "../assets/symbols/s9.png";
import s10 from "../assets/symbols/s10.png";
import s11 from "../assets/symbols/s11.png";
import s12 from "../assets/symbols/s12.gif";
import s13 from "../assets/symbols/s13.png";
import s14 from "../assets/symbols/bitcoin.gif";

// 1. Definición de objetos de símbolos con ID e Imagen
export const SYMBOLS = [
    { id: 1, img: s1, weight: 100},  // Muy común
    { id: 2, img: s2, weight: 100},  // Muy común
    { id: 3, img: s3, weight: 90 },   // Común
    { id: 4, img: s4, weight: 80 },    // Común
    { id: 5, img: s5, weight: 70 },
    { id: 6, img: s6, weight: 60 },
    { id: 7, img: s7, weight: 50 },
    { id: 8, img: s8, weight: 40 },
    { id: 9, img: s9, weight: 20 },
    { id: 10, img: s10, weight: 15 },
    { id: 11, img: s11, weight: 10 },
    { id: 12, img: s12, weight: 2 },   // Jackpot: Casi imposible
    { id: 13, img: s13, weight: 5 },   // Símbolo raro
    { id: 14, img: s14, weight: 5 }, 
  ];

export const REELS = 5;
export const SYMBOL_SIZE = 100;
export const BUFFER = 20;
export const COST_PER_LINE = 1;

// 2. Tabla de pagos usando los IDs de arriba
// Estructura: [ID_DEL_SIMBOLO]: { CANTIDAD: MULTIPLICADOR }
export const PAYTABLE = {
  1:  { 3: 5,   4: 10,  5: 50 },
  2:  { 3: 5,   4: 10,  5: 50 },
  3:  { 3: 5,   4: 10,  5: 50 },
  4:  { 3: 10,  4: 20,  5: 100 },
  5:  { 3: 10,  4: 20,  5: 100 },
  6:  { 3: 10,  4: 20,  5: 100 },
  7:  { 3: 20,  4: 50,  5: 200 },
  8:  { 3: 20,  4: 50,  5: 200 },
  9:  { 3: 50,  4: 100, 5: 400 },
  10: { 3: 50,  4: 100, 5: 400 },
  11: { 3: 100, 4: 200, 5: 500 },
  12: { 3: 200, 4: 500, 5: 500 }, // El Jackpot (GIF)
  13: { 3: 20, 4: 90, 5: 150 }, // El Jackpot (GIF)
  14: { 3: 0, 4: 0, 5: 0 }, // El Jackpot (GIF)
};

// 3. Patrones de líneas (corregidos para un grid de 3 filas: 0, 1, 2)
// 3. Patrones de líneas CORREGIDOS para un grid de 5 filas (0, 1, 2, 3, 4)
export const LINE_PATTERNS = [
    [2, 2, 2, 2, 2], // 1. Centro puro (Fila 2)
    [0, 0, 0, 0, 0], // 2. Arriba del todo (Fila 0)
    [4, 4, 4, 4, 4], // 3. Abajo del todo (Fila 4)
    [1, 1, 1, 1, 1], // 4. Fila intermedia superior (Fila 1)
    [3, 3, 3, 3, 3], // 5. Fila intermedia inferior (Fila 3)
    [0, 1, 2, 3, 4], // 6. Diagonal descendente \
    [4, 3, 2, 1, 0], // 7. Diagonal ascendente /
    [0, 0, 1, 0, 0], // 8. Pico arriba
    [4, 4, 3, 4, 4], // 9. Pico abajo
    [2, 1, 0, 1, 2], // 10. Forma de V invertida arriba
    [2, 3, 4, 3, 2], // 11. Forma de V abajo
    [1, 0, 0, 0, 1], // 12. Alas arriba
    [3, 4, 4, 4, 3], // 13. Alas abajo
    [0, 2, 4, 2, 0], // 14. Zigzag grande
    [4, 2, 0, 2, 4], // 15. Zigzag grande inverso
    [1, 2, 3, 2, 1], // 16. Rombo pequeño centro
    [0, 1, 0, 1, 0], // 17. Sierra pequeña arriba
    [4, 3, 4, 3, 4], // 18. Sierra pequeña abajo
    [2, 0, 2, 0, 2], // 19. Salto centro-arriba
    [2, 4, 2, 4, 2], // 20. Salto centro-abajo
  ];