# Costa Norte — Reserva de horas médicas

**Costa Norte** es una aplicación móvil para que los pacientes de un centro médico conozcan a sus
profesionales y reserven una hora desde el teléfono, sin llamar ni ir en persona. Está construida con
**React Native y Expo**, y también se puede usar en el navegador gracias a `react-native-web`.

Los datos se sirven desde una API REST simulada con **JSON Server** sobre `db.json` (6 especialidades
y 13 profesionales), así que el proyecto se ejecuta completo en local sin un backend propio.

<table>
  <tr>
    <td align="center"><img src="docs/capturas/inicio.png" alt="Inicio" width="230"><br><b>Inicio</b></td>
    <td align="center"><img src="docs/capturas/profesionales.png" alt="Profesionales" width="230"><br><b>Profesionales</b></td>
    <td align="center"><img src="docs/capturas/filtro-especialidad.png" alt="Filtro por especialidad" width="230"><br><b>Filtro por especialidad</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/capturas/reserva.png" alt="Reserva de hora" width="230"><br><b>Reserva de hora</b></td>
    <td align="center"><img src="docs/capturas/reserva-confirmada.png" alt="Reserva confirmada" width="230"><br><b>Confirmación</b></td>
    <td align="center"><img src="docs/capturas/mis-horas.png" alt="Mis horas" width="230"><br><b>Mis horas</b></td>
  </tr>
</table>

> Los pacientes y RUT que aparecen en los datos y las capturas son ficticios.

## Funcionalidades

- **Inicio** con la identidad del centro, mensaje de bienvenida, la próxima hora agendada y accesos
  directos a especialidades y a "Mis horas".
- **Profesionales** con fotografía, especialidad, descripción y valor de la consulta. Búsqueda por nombre
  (ignora tildes y mayúsculas) y filtro por especialidad, combinables, con contador de resultados.
- **Reserva de horas**: fecha entre los días que atiende el profesional en las próximas dos semanas y
  horario disponible (los ocupados o ya pasados aparecen deshabilitados). Formulario con nombre, RUT
  (validación del dígito verificador y formato automático) y motivo de consulta.
- **Confirmación** con el resumen de la reserva. Antes de guardar se revisa otra vez que el horario siga libre.
- **Mis horas**: horas próximas y anteriores, con cancelación confirmada. Al cancelar, el horario vuelve
  a quedar disponible.
- **Estados de interfaz** de carga, error de conexión con "Reintentar" y listas vacías, con un mismo componente.
- **Accesibilidad**: roles, etiquetas y estados accesibles en botones, chips y campos; objetivos táctiles de
  44 a 48 px y colores con contraste AA.

## Tecnologías y versiones

| Pieza | Versión | Propósito |
|---|---|---|
| React Native | 0.88.1 | Componentes nativos (`View`, `Text`, `Image`, `FlatList`, `TextInput`, `Pressable`). |
| Expo | SDK 58 | Entorno de desarrollo y ejecución con Expo Go. |
| React | 19.3.0 | Componentes, estados y hooks. |
| TypeScript | 6.0.3 | Tipos de las entidades y de las props. |
| React Navigation | 7 | Navegación con `bottom-tabs` y `native-stack`. |
| react-native-safe-area-context | 5.11.1 | Respeto del notch y de las barras del sistema. |
| @expo/vector-icons + expo-font | 15.x / 58.0.12 | Íconos (Ionicons). |
| expo-constants | 58.0.16 | Obtener la IP del computador para conectar el teléfono con la API. |
| react-native-web + react-dom | 0.21.4 / 19.3.0 | Ejecutar la app en el navegador. |
| JSON Server | 0.17.4 | API REST simulada sobre `db.json`, con persistencia en el archivo. |

## Requisitos previos

- **Node.js 20 o superior** y npm.
- **Git**.
- Para el teléfono: la app **Expo Go** (Android o iOS), en la misma red Wi-Fi que el computador.

## Instalación

```bash
git clone https://github.com/SantiagoSierraA/costa-norte-reservas.git
cd costa-norte-reservas
npm install
```

## Variables de entorno

Opcional. La app detecta sola la dirección de la API (la IP que entrega Expo en el teléfono, o
`localhost` en el navegador).

| Variable | Valor por defecto | Descripción |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | IP del computador `:3001` | URL de la API REST, por ejemplo `http://192.168.1.10:3001`. |

## Ejecución

La aplicación necesita **dos terminales**: una para la API y otra para Expo.

```bash
# Terminal 1: API REST simulada (puerto 3001)
npm run api
```

```bash
# Terminal 2: servidor de Expo
npm start
```

- **Teléfono:** escanear el código QR con Expo Go.
- **Navegador:** presionar `w` en la terminal de Expo, o ejecutar `npm run web`.
- **Emulador Android:** presionar `a` en la terminal de Expo.

## Comandos

| Comando | Descripción |
|---|---|
| `npm run api` | Levanta JSON Server sobre `db.json` en el puerto 3001 (accesible desde la red local). |
| `npm start` | Servidor de desarrollo de Expo. |
| `npm run web` | Abre la app en el navegador. |
| `npm run android` / `npm run ios` | Abre la app en un emulador o dispositivo. |
| `npx tsc --noEmit` | Comprobación de tipos de TypeScript. |

## Estructura del proyecto

Separación entre **screens** y **components**, agrupando la lógica por funcionalidad:

```text
App.tsx                  # SafeAreaProvider + navegación
src/
├── navigation/          # AppNavigator (tabs + stack) y tipos de las rutas
├── screens/             # Home, Especialidades, Reserva, ReservaConfirmada, MisHoras
├── components/          # AppButton, Chip, Campo, Tarjeta, Avatar, EstadoVista
├── features/
│   ├── especialidades/  # services.ts
│   ├── profesionales/   # services.ts · components/ProfesionalCard
│   └── reservas/        # services.ts · agenda.ts (fechas y horarios) · validaciones.ts (RUT y formulario)
├── lib/                 # api.ts (cliente HTTP) · format.ts (precios y fechas) · confirmar.ts (diálogo)
├── theme/               # theme.ts (tokens visuales)
└── types/               # Especialidad, Profesional, Reserva
db.json                  # Datos de la API simulada
docs/capturas/           # Capturas de pantalla de este README
```

Las pantallas no llaman a `fetch` directamente: usan los servicios de cada funcionalidad. La lógica de
negocio (horarios disponibles, validación del RUT, reservas futuras) está en funciones puras fuera de los
componentes. El estado vive en cada pantalla con `useState`, `useMemo` para filtrar y `useFocusEffect`
para recargar al volver.

## Datos y API

JSON Server expone cada colección de `db.json` como un endpoint REST.

| Colección | Registros | Atributos principales |
|---|---|---|
| `especialidades` | 6 | `id`, `nombre`, `descripcion`, `icono` |
| `profesionales` | 13 | `id`, `nombre`, `especialidadId`, `descripcion`, `valorConsulta`, `imagen`, `dias[]`, `horarios[]` |
| `reservas` | 2 | `id`, `profesionalId`, `fecha`, `hora`, `paciente`, `rut`, `motivo` |

- `profesional.dias` son los días que atiende (`1` = lunes … `6` = sábado) y `profesional.horarios` las horas
  de inicio de cada bloque (`"09:00"`).
- Un horario está disponible si no existe una reserva con el mismo profesional, fecha y hora, y si no ha pasado.

| Operación | Solicitud |
|---|---|
| Especialidades y profesionales | `GET /especialidades`, `GET /profesionales`, `GET /profesionales/:id` |
| Horarios ocupados de un profesional | `GET /reservas?profesionalId=:id` |
| Horas agendadas | `GET /reservas?_sort=fecha,hora&_order=asc,asc` |
| Revisar que el horario siga libre y reservar | `GET /reservas?profesionalId=&fecha=&hora=` y `POST /reservas` |
| Cancelar una hora | `DELETE /reservas/:id` |

## Decisiones técnicas

- **Navegación:** tabs para las tres secciones principales y un stack para el flujo reservar → confirmar.
- **Tokens visuales** en `src/theme/theme.ts` (colores, espaciados, radios, tipografía y área táctil),
  usados por todas las pantallas.
- **Adaptación a pantallas:** `SafeAreaProvider`, `KeyboardAvoidingView` en el formulario, ancho máximo en
  pantallas grandes y listado en 2 columnas desde 760 px (`useWindowDimensions`).
- **Prevención de errores:** horarios ocupados deshabilitados, validación antes de enviar, revalidación del
  horario al confirmar y confirmación antes de cancelar.

## Resolución de problemas frecuentes

| Problema | Solución |
|---|---|
| "No se pudo conectar con el servidor" en el teléfono | Verifica que `npm run api` esté corriendo, que ambos equipos estén en la misma red y que el firewall permita Node.js en redes privadas. |
| La API está en otra dirección | Define `EXPO_PUBLIC_API_URL` antes de `npm start`. |
| Los datos quedaron modificados tras probar reservas | JSON Server escribe en `db.json`. Restaura el original con `git checkout -- db.json`. |
