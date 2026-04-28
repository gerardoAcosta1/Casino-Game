function Reel({ symbol }) {
  console.log("Datos del símbolo:", symbol); // Mira la consola del navegador (F12)
  return (
    <div className="reel">
      {symbol && symbol.img ? (
        <img src={symbol.img} alt="slot" className="symbol-image" />
      ) : (
        <span>Error: Sin imagen</span>
      )}
    </div>
  );
}