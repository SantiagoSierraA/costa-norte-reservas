# Costa Norte: reserva de horas médicas

Cátedra III de Introducción al Desarrollo Web / Móvil · Universidad Católica del Norte.

## Autor

**Santiago Sierra**

## Descripción

Los pacientes de un centro médico debían llamar por teléfono o ir en persona para conocer a los profesionales y
reservar una hora. **Costa Norte** es la primera versión de una aplicación móvil que les permite hacerlo desde el
teléfono. Sus características principales son:

- Pantalla de inicio con la identidad del centro, mensaje de bienvenida, accesos directos y la próxima hora agendada.
- Listado de profesionales con fotografía, especialidad, descripción y valor de la consulta.
- Filtro por especialidad y búsqueda por nombre, combinables.
- Reserva de horas eligiendo fecha y horario disponible, con validación de los datos del paciente y del RUT.
- Sección "Mis horas" para revisar las horas agendadas y cancelarlas con confirmación.
- Los horarios reservados dejan de estar disponibles hasta que la reserva se cancele.

Como pide el enunciado, la evaluación es solo de frontend: no hay backend propio, base de datos ni autenticación.
Los datos se simulan con un archivo `db.json` servido por JSON Server.

## Tecnologías

| Tecnología | Versión | Uso |
|---|---|---|
| React Native | 0.88.1 | Componentes nativos (`View`, `Text`, `Image`, `FlatList`, `TextInput`, `Pressable`) |
| Expo | SDK 58 | Entorno de desarrollo y ejecución con Expo Go |
| React | 19.3.0 | Componentes, estados y hooks |
| TypeScript | 6.0.3 | Tipos de las entidades y de las props |
| React Navigation | 7 | Navegación con `bottom-tabs` y `native-stack` |
| react-native-safe-area-context | 5.11.1 | Respeto del notch y de las barras del sistema |
| @expo/vector-icons y expo-font | 15.1.1 / 58.0.12 | Íconos (Ionicons) |
| expo-constants | 58.0.16 | Obtener la IP del computador para conectarse a la API desde el teléfono |
| react-native-web y react-dom | 0.21.4 / 19.3.0 | Probar la aplicación en el navegador |
| JSON Server | 0.17.4 | API REST simulada sobre `db.json` (persistencia) |

## Instalación

Requisitos: **Node.js 20 o superior**, npm y, para el teléfono, la app **Expo Go** (Android o iOS).

```bash
git clone https://github.com/SantiagoSierraA/Catedra3_IDWM.git
cd Catedra3_IDWM
npm install
```

## Ejecución

La aplicación necesita **dos terminales**: una para la API simulada y otra para Expo.

```bash
# Terminal 1: API REST simulada con JSON Server (puerto 3001)
npm run api
```

```bash
# Terminal 2: servidor de Expo
npm start
```

- **Teléfono:** escanear el código QR con Expo Go. El teléfono y el computador deben estar en la **misma red Wi-Fi**.
  La app usa la misma IP del computador que entrega Expo, así que no hay que configurar nada. Si aparece
  "No se pudo conectar con el servidor", hay que permitir Node.js en el firewall para redes privadas.
- **Navegador:** presionar `w` en la terminal de Expo o ejecutar `npm run web`.
- **Emulador Android:** presionar `a` en la terminal de Expo.

Si la API está en otra dirección, se puede indicar con una variable de entorno antes de `npm start`:
`EXPO_PUBLIC_API_URL=http://192.168.1.10:3001`.

**Persistencia JSON:** JSON Server se ejecuta con `--watch` y escribe cada reserva nueva o cancelada directamente en
`db.json`, así que los cambios se mantienen al cerrar la aplicación. Para volver a los datos iniciales:
`git checkout -- db.json`.

## Datos

JSON Server expone cada colección de `db.json` como un endpoint REST. Los `id` son números.

| Colección | Registros | Atributos |
|---|---|---|
| `especialidades` | 6 | `id`, `nombre`, `descripcion`, `icono` |
| `profesionales` | 13 | `id`, `nombre`, `especialidadId`, `descripcion`, `valorConsulta`, `imagen`, `dias[]`, `horarios[]` |
| `reservas` | 2 | `id`, `profesionalId`, `fecha`, `hora`, `paciente`, `rut`, `motivo` |

- Hay 6 especialidades (Medicina General, Pediatría, Dermatología, Traumatología, Cardiología y Oftalmología) con
  2 o 3 profesionales cada una.
- **`profesional.especialidadId`** apunta al `id` de su especialidad.
- **`profesional.dias`** son los días de la semana en que atiende (`1` = lunes … `6` = sábado) y
  **`profesional.horarios`** las horas de inicio de cada bloque (`"09:00"`).
- **`reserva.fecha`** tiene formato `AAAA-MM-DD` y **`reserva.hora`** `HH:MM`. El RUT se guarda con puntos y guion.
- Un horario está disponible si no existe una reserva con el mismo `profesionalId`, `fecha` y `hora`, y si no ha pasado.

Solicitudes que realiza la aplicación:

| Operación | Solicitud |
|---|---|
| Listar especialidades y profesionales | `GET /especialidades`, `GET /profesionales` |
| Obtener un profesional y su especialidad | `GET /profesionales/:id`, `GET /especialidades/:id` |
| Horarios ocupados de un profesional | `GET /reservas?profesionalId=:id` |
| Listar las horas agendadas | `GET /reservas?_sort=fecha,hora&_order=asc,asc` |
| Revisar que el horario siga libre y reservar | `GET /reservas?profesionalId=&fecha=&hora=` y `POST /reservas` |
| Cancelar una hora | `DELETE /reservas/:id` |

## Funcionalidades

- **Inicio:**
  - Nombre y logotipo del centro médico, lema y mensaje de bienvenida.
  - Tarjeta con la próxima hora médica (fecha, hora, profesional y especialidad) o, si no hay, un botón para reservar.
  - Accesos directos a especialidades y a mis horas, y una grilla con las especialidades que abre el listado ya filtrado.
- **Especialidades y profesionales:**
  - Tarjeta reutilizable por profesional con nombre completo, fotografía, especialidad, descripción, valor de la
    consulta y botón "Reservar hora". Si la foto no carga, se muestran sus iniciales.
  - Buscador por nombre que ignora tildes y mayúsculas, y filtro por especialidad con chips. Se pueden combinar.
  - Contador de resultados y mensaje con opción de limpiar filtros cuando no hay coincidencias.
- **Reserva de horas:**
  - Selección de fecha entre los días que atiende el profesional en las próximas dos semanas.
  - Selección de horario: los ocupados o ya pasados aparecen tachados y deshabilitados.
  - Nombre completo, RUT (con validación del dígito verificador y formato automático) y motivo de consulta.
  - Mensajes de error por campo y un aviso general si falta algo. Antes de guardar se revisa otra vez que el
    horario siga libre.
  - Pantalla de confirmación con el resumen de la reserva y accesos a "Mis horas" o al inicio.
- **Mis horas:**
  - Horas próximas y anteriores separadas, con profesional, especialidad, fecha, hora, paciente y motivo.
  - Cancelar pide confirmación. Al cancelar, la reserva se elimina, se muestra un mensaje de éxito y el horario
    vuelve a estar disponible.
  - Se actualiza cada vez que se entra a la pantalla.
- **Estados de interfaz:** carga, error de conexión con botón "Reintentar" y listas vacías, con el mismo componente
  en todas las pantallas.

## Diseño, UX y accesibilidad

- **Tokens visuales** en `src/theme/theme.ts` (colores, espaciados, radios, tamaños de letra y área táctil), como en
  la clase 14. Todas las pantallas los usan, lo que mantiene la consistencia visual.
- **Navegación:** tabs para las tres secciones principales y stack para el flujo reservar → confirmar (clase 13).
  Los íconos de las tabs cambian de contorno a relleno en la sección activa.
- **Accesibilidad:**
  - `accessibilityRole`, `accessibilityLabel` y `accessibilityState` (seleccionado, deshabilitado, ocupado) en
    botones, chips y campos. Por ejemplo, "Reservar hora con Dra. Camila Rojas Fuentes".
  - Botones y chips de 44 a 48 px de alto como mínimo.
  - Colores con contraste AA sobre fondo blanco (verde azulado `#0F766E`, texto `#0F172A`, secundario `#475569`).
  - Errores anunciados con `accessibilityRole="alert"`.
- **Adaptación a pantallas:** `SafeAreaProvider`, `KeyboardAvoidingView` en el formulario, contenido con ancho máximo
  en pantallas grandes y listado de profesionales en 2 columnas desde 760 px (`useWindowDimensions`).
- **Heurísticas de Nielsen aplicadas:**
  - *Visibilidad del estado del sistema:* indicadores de carga, botones con "Procesando...", contador de resultados y próxima hora en el inicio.
  - *Prevención de errores:* horarios ocupados deshabilitados, validación antes de enviar y confirmación antes de cancelar.
  - *Ayuda a reconocer y recuperarse de errores:* mensajes por campo en lenguaje simple y "Reintentar" si falla la API.
  - *Consistencia y estándares:* mismos componentes y tokens en todas las pantallas.
  - *Control y libertad del usuario:* volver atrás en el stack y opción de no cancelar en el diálogo.
  - *Reconocer antes que recordar:* el resumen del profesional se mantiene visible al reservar.
  - *Diseño minimalista:* cancelar es un botón de contorno rojo, menos llamativo que la acción principal.

## Arquitectura

Se separan **screens** y **components** (clase 13) y se agrupa por funcionalidad con capas ligeras (clase 12):

```
App.tsx                        SafeAreaProvider + navegación
src/
├── navigation/                AppNavigator (tabs + stack) y tipos de las rutas
├── screens/                   HomeScreen, EspecialidadesScreen, ReservaScreen, ReservaConfirmadaScreen, MisHorasScreen
├── components/                AppButton, Chip, Campo, Tarjeta, Avatar, EstadoVista (genéricos)
├── features/
│   ├── especialidades/        services.ts
│   ├── profesionales/         services.ts · components/ProfesionalCard
│   └── reservas/              services.ts · agenda.ts (fechas y horarios) · validaciones.ts (RUT y formulario)
│                              components/ReservaCard
├── lib/                       api.ts (cliente HTTP) · format.ts (precios y fechas) · confirmar.ts (diálogo)
├── theme/                     theme.ts (tokens visuales)
└── types/                     Especialidad, Profesional, Reserva
```

Las pantallas no llaman a `fetch` directamente: usan los servicios de cada funcionalidad. La lógica de negocio
(horarios disponibles, validación del RUT, reservas futuras) está en funciones puras fuera de los componentes.
El estado vive en cada pantalla con `useState`, `useMemo` para filtrar y `useFocusEffect` para recargar al volver.

## AI Disclosure

**Herramienta:** Claude Code (Anthropic), un asistente de programación usado desde la terminal. No se usaron otras
herramientas de IA.

**Propósito:**

- Generar código inicial de componentes, pantallas y servicios a partir de lo que yo pedía para cada funcionalidad.
- Crear los datos de ejemplo de `db.json` (especialidades, profesionales y horarios).
- Resolver dudas de React Navigation 7 y de Expo, como tipar pantallas de tabs que abren pantallas del stack o
  conectar el teléfono con JSON Server usando la IP que entrega Expo.
- Revisar accesibilidad, contraste y el cumplimiento de la rúbrica.
- Redactar una primera versión de este README, que después ajusté.

**Componentes y funcionalidades donde se usó:**

- Configuración inicial, tipos y cliente de la API (`lib/api.ts`).
- Componentes de UI (`AppButton`, `Chip`, `Campo`, `EstadoVista`, `Avatar`) y navegación.
- Inicio, listado y filtros de profesionales, formulario de reserva con validación de RUT y sección "Mis horas".

**Cómo se revisaron, adaptaron y verificaron los resultados:**

Seguí el flujo de trabajo con IA visto en la clase 12, en vez de pedir la aplicación completa de una vez:

1. **Definir:** para cada funcionalidad expliqué qué se quería construir a partir del enunciado.
2. **Contextualizar:** indiqué el stack (React Native con Expo, TypeScript, React Navigation y JSON Server), la
   separación entre screens y components y que se usara lo visto en las clases 13 y 14.
3. **Dividir:** avancé una rama `feature/*` a la vez, con un commit por cada parte de la funcionalidad.
4. **Revisar:** leí el código propuesto buscando errores típicos de la IA: propiedades o íconos que no existen,
   falta de estados de carga, error o vacío, botones pequeños, falta de etiquetas de accesibilidad y código repetido.
5. **Probar:** comprobación de tipos con `npx tsc --noEmit` en cada commit y pruebas manuales con JSON Server
   corriendo: búsqueda sin tildes, filtro desde el inicio, formulario vacío, RUT inválido, reserva completa,
   horario ocupado que queda deshabilitado, cancelación y vistas de teléfono (375 px) y tablet (768 px).
6. **Refinar:** pedí cambios concretos según lo que encontré, por ejemplo que el botón de cancelar no fuera más
   llamativo que la acción principal o que el contador indique la especialidad filtrada.
