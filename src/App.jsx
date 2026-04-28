import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Casino from "./pages/Casino";
import { obtenerSaldo } from "./services/casinoApi";

import '../src/App.css'
function App() {
  const [usuario, setUsuario] = useState(() => {
    const saved = localStorage.getItem("usuario");
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (!usuario?.id) return;

    // Sincronizar saldo cada 30 segundos
    const syncBalance = async () => {
      try {
       const data = await obtenerSaldo(usuario.id);
if (!data) return;
        const saldoServidor = Number(data.saldo);
        const saldoLocal = Number(usuario.saldo);

        if (saldoServidor !== saldoLocal) {
          const usuarioActualizado = { ...usuario, saldo: saldoServidor };
          setUsuario(usuarioActualizado);
          localStorage.setItem("usuario", JSON.stringify(usuarioActualizado));
        }
      } catch (err) {
        console.error("Error sincronizando saldo:", err);
      }
    };

    syncBalance();
    const interval = setInterval(syncBalance, 30000);
    return () => clearInterval(interval);
  }, [usuario?.id]);

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={
            !usuario ? (
              <Login setUsuario={setUsuario} />
            ) : (
              <Navigate to="/" />
            )
          }
        />

        <Route
          path="/"
          element={
            usuario ? (
              <Casino setUsuario={setUsuario} userId={usuario.id} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route path="*" element={<Navigate to={usuario ? "/" : "/login"} />} />
      </Routes>
    </Router>
  );
}

export default App;