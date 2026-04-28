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

  // DEMO: usuarios de prueba
  const demoUsers = {
    "demo": "123",
    "test": "test"
  };

  if (demoUsers[nombre] === password) {
    const userData = {
      id: 1,
      nombre: nombre,
      saldo: 500,
      es_admin: false
    };
    localStorage.setItem("usuario", JSON.stringify(userData));
    setUsuario(userData);
    navigate("/");
  } else {
    alert("Usuario o contraseña incorrectos");
  }
}

return (
  <div className="login-container">
    <div className="login-box">
      <h2>Iniciar sesión</h2>
      
      {/* Usuarios de Demo */}
      <div className="demo-info">
        <p><strong>👤 Usuarios de prueba:</strong></p>
        <p>Usuario: <code>demo</code> | Contraseña: <code>123</code></p>
        <p>Usuario: <code>test</code> | Contraseña: <code>test</code></p>
      </div>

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
        <button type="submit">Entrar</button>
      </form>
    </div>
  </div>
);
}