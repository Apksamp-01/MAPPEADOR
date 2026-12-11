import AsyncStorage from "@react-native-async-storage/async-storage";

import type { MapperProject } from "./model";

const ACTIVE_PROJECT_KEY = "mapperxpro.active-project.v1";

export async function loadProject() {
  const raw = await AsyncStorage.getItem(ACTIVE_PROJECT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MapperProject;
  } catch {
    await AsyncStorage.removeItem(ACTIVE_PROJECT_KEY);
    return null;
  }
}

export async function saveProject(project: MapperProject) {
  await AsyncStorage.setItem(ACTIVE_PROJECT_KEY, JSON.stringify(project));
}

export async function clearProject() {
  await AsyncStorage.removeItem(ACTIVE_PROJECT_KEY);
}
