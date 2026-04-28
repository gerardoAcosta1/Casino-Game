import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSlotMachine } from "../assets/hooks/useSlotMachine";
import ReelsContainer from "../components/reels/ReelsContainer";
import SpinButton from "../components/reels/SpinButton";
import DealerChat from "../components/dealer/DealerChat";
import "./styles/Casino.css";  // con mayúscula
import { SYMBOLS, PAYTABLE } from "../utils/slotConfig";
import imagen3 from "../assets/symbols/bitcoin.gif";

export default function Casino({ setUsuario, userId }) {
  const navigate = useNavigate();
  const usuarioLocal = JSON.parse(localStorage.getItem("usuario")) || { saldo: 0 };

  // ============ HOOK PRINCIPAL ============
  const {
    reels,
    balance,
    message,
    activeLines,
    totalBet,
    betPerLine,
    winningLines,
    increaseBet,
    decreaseBet,
    spin,
    requestStop,
    addLine,
    removeLine,
    previewLines,
    mode,
    nearWinRows,
    consola
  } = useSlotMachine(usuarioLocal.id, usuarioLocal.saldo);

  // ============ ESTADO LOCAL ============
  const [isAutoSpin, setIsAutoSpin] = useState(false);
  const [gameState, setGameState] = useState({
    result: null,
    winAmount: 0,
    balance: usuarioLocal.saldo,
    sessionStats: { 
      spinsWithoutWin: 0, 
      sessionLoss: 0,
      initialBalance: usuarioLocal.saldo
    }
  });

  const isSpinning = reels.some(r => r.spinning);

  // ============ ACTUALIZAR GAME STATE ============
  useEffect(() => {
    console.log("Message cambió:", message);
    
    if (!message) return;

    const isWin = message.includes("GANASTE");
    const winAmount = isWin ? parseFloat(message.match(/\$([0-9.]+)/)?.[1] || 0) : 0;

    setGameState(prev => ({
      result: isWin ? "win" : "loss",
      winAmount,
      balance,
      sessionStats: {
        spinsWithoutWin: isWin ? 0 : prev.sessionStats.spinsWithoutWin + 1,
        sessionLoss: usuarioLocal.saldo - balance,
        initialBalance: usuarioLocal.saldo
      }
    }));
  }, [message, balance]);

  // ============ KEYBOARD CONTROLS ============
  useEffect(() => {
    const handleKeyPress = (e) => {
      const keyNum = parseInt(e.key);

      if (keyNum >= 1 && keyNum <= 5 && isSpinning) {
        requestStop(keyNum - 1);
        return;
      }

      if ((e.key === "Enter" || e.key === " ") && !isSpinning) {
        e.preventDefault();
        spin();
        return;
      }

      if (!isSpinning) {
        if (e.key === "+" || e.key === "Add") {
          addLine();
        } else if (e.key === "-" || e.key === "Subtract") {
          removeLine();
        } else if (e.key === "ArrowUp") {
          increaseBet();
        } else if (e.key === "ArrowDown") {
          decreaseBet();
        }
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isSpinning, requestStop, addLine, removeLine, spin, increaseBet, decreaseBet]);

  // ============ AUTO SPIN ============
  useEffect(() => {
    let timer;

    if (isAutoSpin && !isSpinning) {
      const hayPremio = winningLines && winningLines.length > 0;

      if (hayPremio) {
        setIsAutoSpin(false);
        return;
      }

      timer = setTimeout(() => {
        if (balance >= totalBet) {
          spin();
        } else {
          setIsAutoSpin(false);
        }
      }, 1500);
    }

    return () => clearTimeout(timer);
  }, [isAutoSpin, isSpinning, balance, totalBet, spin, winningLines]);

  // ============ RENDER ============
  return (
    <div className="casino">
      {/* Botón Salir */}
      <div className="salir__container" onClick={() => {
        localStorage.removeItem("usuario");
        setUsuario(null);
        navigate("/login");
      }}>
        <h4 className="mensaje__salir">Salir</h4>
        <img src="/images/salir.png" alt="Salir" className="image__salir" />
      </div>

      <div className="machine">
        <h2 className="title">LE CACHIMBE</h2>

        {/* HUD Info */}
        <div className="hud">
          <div className="hud-box balance__white">${balance.toFixed(2)}</div>
          <div className="hud-box">LINES {activeLines}</div>
          <div className="hud-box">Bet: {betPerLine.toFixed(2)}</div>
          <div className="hud-box">Total Bet: ${totalBet}</div>
        </div>

        {/* Reels */}
        <div className="reels-wrapper">
          <ReelsContainer
            reels={reels}
            winningLines={winningLines}
            spinning={isSpinning}
            activeLines={activeLines}
            message={message}
            previewLines={previewLines}
            mode={mode}
            nearWinRows={nearWinRows}
          />
        </div>

        <img className="imagen__dinero_3" src={imagen3} alt="" />

        {/* Controles */}
        <div>
          <div className="selector-lineas-pildora">
            <button className="btn-step" onClick={removeLine}>−</button>
            <div className="visor-central">
              <span className="num-active">{activeLines}</span>
              <span className="label-active">LÍNEAS</span>
            </div>
            <button className="btn-step" onClick={addLine}>+</button>
          </div>

          <SpinButton onSpin={spin} disabled={isSpinning} />
          <button className={`auto__spin ${isAutoSpin ? "active" : ""}`} onClick={() => setIsAutoSpin(!isAutoSpin)}>
            {isAutoSpin ? "STOP AUTO" : "AUTO"}
          </button>
        </div>

        {/* Mensaje de resultado */}
        {message && (
          <div className={`result-message ${message.includes("WIN") ? "win" : ""}`}>
            {message}
          </div>
        )}
      </div>

      {/* Tabla de Pagos */}
      <div className="tablero__pagos">
        <h3 className="tablero__titulo">Tabla de Premios</h3>
        <div className="tablero__grid">
          {Object.entries(PAYTABLE).map(([id, premios]) => {
            const simbolo = SYMBOLS.find(s => s.id === parseInt(id));
            return (
              <div key={id} className="fila__pago">
                <div className="col__simbolo">
                  {simbolo && <img src={simbolo.img} alt={`Símbolo ${id}`} />}
                </div>
                <div className="col__premios">
                  <div className="premio__bloque">
                    <span className="x__label">3x</span>
                    <span className="valor">${premios[3]}</span>
                  </div>
                  <div className="premio__bloque">
                    <span className="x__label">4x</span>
                    <span className="valor">${premios[4]}</span>
                  </div>
                  <div className="premio__bloque">
                    <span className="x__label">5x</span>
                    <span className="valor destacados">${premios[5]}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dealer IA */}
      <DealerChat gameState={gameState} onDealerMessage={() => {}} />
    </div>
  );
}