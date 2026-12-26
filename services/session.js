import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "authToken";

// The token goes in the phone's encrypted storage; the rest is only for display.
export const saveSession = async ({ token, user }) => {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await AsyncStorage.multiSet([
    ["userId", user.id],
    ["name", user.name],
    ["email", user.email],
  ]);
};

export const getToken = () => SecureStore.getItemAsync(TOKEN_KEY);

export const clearSession = async () => {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await AsyncStorage.multiRemove(["userId", "name", "email"]);
};
