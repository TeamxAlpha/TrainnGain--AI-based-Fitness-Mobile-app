import { useCallback, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { getToken } from "../services/session";

// Reads who is logged in each time the screen is shown, so login and logout
// are picked up when returning to it. `user` is undefined while loading.
export default function useUser() {
  const [user, setUser] = useState();

  const refresh = useCallback(async () => {
    const [token, name] = await Promise.all([getToken(), AsyncStorage.getItem("name")]);
    setUser(token ? { name: name || "" } : null);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  return { user, refresh };
}
