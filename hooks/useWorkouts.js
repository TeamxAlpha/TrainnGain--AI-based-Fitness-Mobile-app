import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import api, { getErrorMessage } from "../services/api";
import useUser from "./useUser";

// The user's saved workouts, newest first, reloaded each time the screen is shown.
// `workouts` is undefined until they have loaded.
export default function useWorkouts() {
  const { user, refresh } = useUser();
  const [workouts, setWorkouts] = useState();
  const [error, setError] = useState("");

  const loggedIn = Boolean(user);
  const load = useCallback(() => {
    if (!loggedIn) {
      setWorkouts(undefined);
      return;
    }
    setError("");
    api.get("/workouts")
      .then(({ data }) => setWorkouts(data.data))
      .catch((requestError) => {
        setError(getErrorMessage(requestError));
        refresh(); // an expired login shows the login prompt
      });
  }, [loggedIn, refresh]);
  useFocusEffect(load);

  return { user, workouts, error, reload: load };
}
