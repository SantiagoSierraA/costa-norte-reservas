import { Alert, Platform } from "react-native";

// En web Alert no muestra botones, por eso se usa window.confirm
export function confirmar(titulo: string, mensaje: string, textoAceptar: string) {
  if (Platform.OS === "web") return Promise.resolve(window.confirm(`${titulo}\n\n${mensaje}`));
  return new Promise<boolean>((resolve) =>
    Alert.alert(titulo, mensaje, [
      { text: "Volver", style: "cancel", onPress: () => resolve(false) },
      { text: textoAceptar, style: "destructive", onPress: () => resolve(true) },
    ]),
  );
}
