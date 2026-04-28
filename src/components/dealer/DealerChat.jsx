// components/dealer/DealerChat.jsx
import { useState, useEffect, useRef } from "react";
import { generateDealerComment, askDealer } from "../../services/aiDealer";
import "./styles/dealer.css";

export default function DealerChat({ gameState, onDealerMessage }) {
  const [messages, setMessages] = useState([
    { role: "dealer", content: "¡Hola! Soy tu dealer. Buena suerte en el juego." }
  ]);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const messagesEndRef = useRef(null);

  // Auto-scroll al último mensaje
  // Auto-scroll al último mensaje
const scrollToBottom = () => {
  messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
};

useEffect(() => {
  scrollToBottom();
}, [messages]);

/**
 * Genera comentario automático del dealer después de una tirada
 */
useEffect(() => {
  console.log("GameState cambió:", gameState);
  
  if (!gameState || gameState.result === null) return;

  const generateComment = async () => {
    console.log("Generando comentario para:", gameState.result);
    try {
      const comment = await generateDealerComment(gameState);
      if (comment) {
        console.log("Comentario recibido:", comment);
        const newMessage = { role: "dealer", content: comment };
        setMessages(prev => [...prev, newMessage]);
        if (onDealerMessage) onDealerMessage(comment);
      }
    } catch (error) {
      console.error("Error generando comentario:", error);
    }
  };

  generateComment();
}, [gameState, onDealerMessage]);

  /**
   * Maneja preguntas del usuario al dealer
   */
  const handleAskDealer = async (e) => {
    e.preventDefault();

    if (!userInput.trim() || loading) return;

    // Agregar mensaje del usuario
    const userMessage = { role: "user", content: userInput };
    setMessages(prev => [...prev, userMessage]);
    setUserInput("");
    setLoading(true);

    try {
      const dealerResponse = await askDealer(userInput, {
        balance: gameState?.balance || 0,
        lastResult: gameState?.result || "ninguno",
        sessionLoss: gameState?.sessionStats?.sessionLoss || 0
      });

      const dealerMessage = { role: "dealer", content: dealerResponse };
      setMessages(prev => [...prev, dealerMessage]);
    } catch (error) {
      const errorMessage = { 
        role: "dealer", 
        content: "Disculpa, tuve un problema. Intenta de nuevo." 
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`dealer-chat ${isOpen ? "open" : "closed"}`}>
      {/* Header */}
      <div className="dealer-header">
        <div className="dealer-title">
          <span className="dealer-icon">🎰</span>
          Dealer IA
        </div>
        <button 
          className="dealer-toggle"
          onClick={() => setIsOpen(!isOpen)}
          title={isOpen ? "Cerrar" : "Abrir"}
        >
          {isOpen ? "−" : "+"}
        </button>
      </div>

      {/* Chat messages */}
      {isOpen && (
        <>
          <div className="dealer-messages">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`dealer-message ${msg.role === "dealer" ? "from-dealer" : "from-user"}`}
              >
                <div className="message-content">
                  {msg.role === "dealer" && <span className="dealer-badge">🎰</span>}
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="dealer-message from-dealer loading">
                <div className="message-content">
                  <span className="typing-indicator">
                    <span></span><span></span><span></span>
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form className="dealer-input-form" onSubmit={handleAskDealer}>
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Pregunta algo..."
              disabled={loading}
              className="dealer-input"
            />
            <button
              type="submit"
              disabled={loading || !userInput.trim()}
              className="dealer-send-btn"
            >
              {loading ? "..." : "→"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
