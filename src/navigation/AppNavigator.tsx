import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { EspecialidadesScreen } from "../screens/EspecialidadesScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { MisHorasScreen } from "../screens/MisHorasScreen";
import { ReservaConfirmadaScreen } from "../screens/ReservaConfirmadaScreen";
import { ReservaScreen } from "../screens/ReservaScreen";
import { theme } from "../theme/theme";
import { RootStackParamList, TabParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const temaNavegacion = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: theme.colors.primary,
    background: theme.colors.background,
    card: theme.colors.surface,
    text: theme.colors.text,
    border: theme.colors.disabled,
  },
};

const encabezado = {
  headerStyle: { backgroundColor: theme.colors.primary },
  headerTintColor: "#FFFFFF",
  headerTitleStyle: { fontWeight: "700" as const },
};

type Icono = keyof typeof Ionicons.glyphMap;

// Icono relleno para la tab activa y de contorno para las demas
const iconos: Record<keyof TabParamList, [Icono, Icono]> = {
  Inicio: ["home", "home-outline"],
  Especialidades: ["people", "people-outline"],
  MisHoras: ["calendar", "calendar-outline"],
};

// Tabs para las secciones principales
function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...encabezado,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons name={iconos[route.name][focused ? 0 : 1]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} options={{ title: "Inicio" }} />
      <Tab.Screen
        name="Especialidades"
        component={EspecialidadesScreen}
        options={{ title: "Profesionales", tabBarLabel: "Especialidades" }}
      />
      <Tab.Screen name="MisHoras" component={MisHorasScreen} options={{ title: "Mis horas" }} />
    </Tab.Navigator>
  );
}

// Stack para los flujos que se apilan sobre las tabs
export function AppNavigator() {
  return (
    <NavigationContainer theme={temaNavegacion}>
      <Stack.Navigator screenOptions={{ ...encabezado, headerBackButtonDisplayMode: "minimal" }}>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="Reserva" component={ReservaScreen} options={{ title: "Reservar hora" }} />
        <Stack.Screen
          name="ReservaConfirmada"
          component={ReservaConfirmadaScreen}
          options={{ title: "Reserva confirmada", headerLeft: () => null, gestureEnabled: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
