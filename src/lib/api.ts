import Constants from "expo-constants";
import { Platform } from "react-native";

// En Expo Go la API corre en el mismo computador que el servidor de Expo
function obtenerUrlBase() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  if (Platform.OS === "web") return "http://localhost:3001";
  const host = Constants.expoConfig?.hostUri?.split(":")[0] ?? "localhost";
  return `http://${host}:3001`;
}

export const API_URL = obtenerUrlBase();

export async function api<T>(ruta: string, opciones?: RequestInit): Promise<T> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      headers: { "Content-Type": "application/json" },
      ...opciones,
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. Revisa que la API esté encendida.");
  }
  if (!respuesta.ok) throw new Error(`La solicitud falló (${respuesta.status}).`);
  return respuesta.json() as Promise<T>;
}
