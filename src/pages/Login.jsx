import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./styles/Login.css";  // con mayúscula
import { loginUser } from "../services/casinoApi";

export default function Login({ setUsuario }) {
  const [nombre, setNombre] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();

    if (!nombre || !password) {
      alert("Completa todos los campos");
      return;
    }

    setLoading(true);

    try {
      const data = await loginUser(nombre, password);
      localStorage.setItem("usuario", JSON.stringify(data));
      setUsuario(data);
      navigate("/");
    } catch (err) {
      alert(err.message || "Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Iniciar sesión</h2>
        <form onSubmit={handleLogin}>
          <input
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Usuario"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña"
          />
          <button type="submit" disabled={loading}>
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}