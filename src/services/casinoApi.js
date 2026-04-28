// services/casinoApi.js

const API_URL = "http://localhost:3001/api/usuarios";

export const loginUser = async (nombre, password) => {
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre, password })
  });
  
  const data = await res.json();
  
  if (!res.ok) {
    throw new Error(data.mensaje || "Error de login");
  }
  
  return data;
};

export const obtenerSaldo = async (userId) => {
  const res = await fetch(`${API_URL}/${userId}/saldo`);
  if (!res.ok) return null;
  return res.json();
};

export const actualizarBalance = async (userId, balance) => {
  try {
    const res = await fetch(`${API_URL}/actualizar-balance`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: userId, balance })
    });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error("Error de red:", error);
    return null;
  }
};