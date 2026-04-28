import React from 'react';
import { LINE_PATTERNS } from "../../utils/slotConfig";
import "./styles/reelsContainer.css";
import { SYMBOL_SIZE } from "../../utils/slotConfig";
export default function ReelsContainer({
  reels,
  winningLines = [],
  smallWinLines = [],
  bigWinLines = [],
  previewLines = [],
  mode,
  nearWinRows = [],
  isSpinning,
  consola,
  isAnticipating
}) {
  return (
    <div className="reels-wrapper">

      <div className="reels-container">
        {console.log(reels)}
        {reels.map((reel, colIndex) => {
          const totalSymbols = reel.symbols.length;
          console.log(reel.spinning)

          // La distancia que la tira debe "caer"
          const distance = (totalSymbols - 5) * 100;

          return (
            <div className={`reel ${isAnticipating && colIndex === 4 ? "carrete-anticipacion" : ""}`} key={colIndex}>
              <div
                className={`reel-strip ${reel.spinning ? "is-spinning" : "is-stopped"} ${reel.settling ? "settling" : ""}`}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  transform: `translateY(${reel.offset}px)`
                }}
              >
                {reel.symbols.map((symbol, rowIndex) => {
                  // El resultado final son los primeros 5 del array
                  const visualRowIndex = rowIndex - Math.floor(reel.offset / SYMBOL_SIZE);
                  const isWinningSymbol =
                    !isSpinning &&
                    winningLines.some(lineIdx =>
                      LINE_PATTERNS[lineIdx]?.[colIndex] === visualRowIndex
                    );

                  const isSmallWinSymbol =
                    !isSpinning && smallWinLines.some(lineIdx =>
                      LINE_PATTERNS[lineIdx]?.[colIndex] === visualRowIndex
                    );

                  const isBigWinSymbol =
                    !isSpinning && bigWinLines.some(lineIdx =>
                      LINE_PATTERNS[lineIdx]?.[colIndex] === visualRowIndex
                    );

                  const isNearRow =
                    mode === "near" &&
                    !isSpinning &&
                    nearWinRows[colIndex] === visualRowIndex;

                  return (
                    <div
                      key={rowIndex}
                      className={`symbol-slot
                        ${isWinningSymbol ? "is-winner" : ""}
                        ${isNearRow ? "is-near-row" : ""}
                        ${isSmallWinSymbol ? "is-small-win" : ""}
                        ${isBigWinSymbol ? "is-big-win" : ""}
                      `}
                    >
                      <img
                        /* Soporte para objeto {img: '...'} o string directo */
                        src={symbol?.img || symbol}
                        alt="symbol"
                        className={`symbol-image ${isNearRow ? "is-near" : ""}`}
                      />

                      {isWinningSymbol && <div className="symbol-glow-extra" />}
                      {isSmallWinSymbol && <div className="symbol-glow-small" />}
                      {isBigWinSymbol && <div className="symbol-glow-big" />}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {(winningLines.length > 0 || previewLines.length > 0) && (
        <svg className="slot-lines-svg" viewBox="0 0 632 500">
          {previewLines.map(idx => {
            const pattern = LINE_PATTERNS[idx]; const ROW_OFFSET = -1;

            const points = pattern.map((r, c) =>
              `${c * 126.4 + 63.2},${r * SYMBOL_SIZE + SYMBOL_SIZE / 2}`).join(" ");
            return <polyline key={`preview-${idx}`} points={points} className="line-preview" />;
          })}

          {winningLines.map(idx => {
            const pattern = LINE_PATTERNS[idx];
            const points = pattern
              .map((r, c) => `${c * 126.4 + 63.2},${r * SYMBOL_SIZE + SYMBOL_SIZE / 2}`)
              .join(" ");
            return <polyline key={`win-${idx}`} points={points} className="line-winner" />;
          })}
        </svg>
      )}
    </div>
  );
}