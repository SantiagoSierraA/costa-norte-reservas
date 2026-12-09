import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { theme } from "../theme/theme";

interface Props {
  uri: string;
  nombre: string;
  tamano?: number;
}

// Si la foto no carga se muestran las iniciales del profesional
export function Avatar({ uri, nombre, tamano = 72 }: Props) {
  const [falla, setFalla] = useState(false);
  const iniciales = nombre
    .replace(/^Dr[a]?\.\s*/, "")
    .split(" ")
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("");
  const forma = { width: tamano, height: tamano, borderRadius: tamano / 2 };

  return (
    <View style={[styles.fondo, forma]}>
      <Text style={[styles.iniciales, { fontSize: tamano / 3 }]}>{iniciales}</Text>
      {!falla && (
        <Image
          source={{ uri }}
          style={[StyleSheet.absoluteFill, forma]}
          onError={() => setFalla(true)}
          accessibilityLabel={`Fotografía de ${nombre}`}
          resizeMode="cover"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: {
    backgroundColor: theme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  iniciales: { fontWeight: "700", color: theme.colors.primaryDark },
});
