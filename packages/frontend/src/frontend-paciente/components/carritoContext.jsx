import React, { createContext, useContext, useState, useCallback, useEffect } from "react";

const CarritoContext = createContext(null);
const STORAGE_KEY = "sweetmedical_carrito";

function leerCarritoInicial() {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    const parsed = guardado ? JSON.parse(guardado) : [];
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((item) => item && typeof item === "object" && item.id);
  } catch {
    return [];
  }
}

export function CarritoProvider({ children }) {
  const [items, setItems] = useState(leerCarritoInicial);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const agregar = useCallback((turno) => {
    setItems((prev) => {
      if (prev.some((t) => t.id === turno.id)) return prev;
      return [...prev, turno];
    });
  }, []);

  const quitar = useCallback((turnoId) => {
    setItems((prev) => prev.filter((t) => t.id !== turnoId));
  }, []);

  const vaciar = useCallback(() => {
    setItems([]);
  }, []);

  const estaEnCarrito = useCallback(
    (turnoId) => items.some((t) => t.id === turnoId),
    [items]
  );

  const totalAPagar = items.reduce((acc, t) => acc + (t.montoPaciente ?? 0), 0);
  const totalAhorro = items.reduce(
    (acc, t) => acc + ((t.costo ?? 0) - (t.montoPaciente ?? 0)),
    0
  );

  return (
    <CarritoContext.Provider
      value={{
        items,
        agregar,
        quitar,
        vaciar,
        estaEnCarrito,
        totalAPagar,
        totalAhorro,
        cantidad: items.length,
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
}

export function useCarrito() {
  const ctx = useContext(CarritoContext);
  if (!ctx) throw new Error("useCarrito debe usarse dentro de CarritoProvider");
  return ctx;
}