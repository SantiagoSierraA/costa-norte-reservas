import { NavigatorScreenParams } from "@react-navigation/native";

export type TabParamList = {
  Inicio: undefined;
  Especialidades: { especialidadId?: number } | undefined;
  MisHoras: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
};
