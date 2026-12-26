import React from "react";
import { DarkTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "./theme";
import HomeScreen from "./screens/HomeScreen";
import TrainScreen from "./screens/TrainScreen";
import NutritionScreen from "./screens/Nutrition";
import ProgressTracking from "./screens/ProgressTracking";
import Profile from "./screens/ProfileScreen";
import WorkoutScreen from "./screens/WorkoutScreen";
import FitScreen from "./screens/FitScreen";
import RestScreen from "./screens/RestScreen";
import Login from "./screens/LoginScreen";
import Signup from "./screens/SignupScreen";
import CustomWorkout from "./screens/CustomWorkouts";
import StartWorkout from "./screens/StartWorkout";
import GoalAchievement from "./screens/GoalAchievement";
import PerformanceAnalytics from "./screens/PerformanceAnalytics";
import BicepCurlCheck from "./screens/BicepCurl";
import RecoveryZoneScreen from "./screens/RecoveryZone";
import RecoveryExercises from "./screens/RecoveryExercises";
import ChatBot from "./screens/ChatBot";
import CaloriePlanner from "./screens/Calorieplanner";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
  },
};

const tabIcon = (name) => {
  const TabIcon = ({ color, size }) => <MaterialCommunityIcons name={name} color={color} size={size} />;
  return TabIcon;
};

const TAB_BAR_HEIGHT = 58;

const Tabs = () => {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: TAB_BAR_HEIGHT + bottom, paddingTop: 4 },
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: tabIcon("home-variant") }} />
      <Tab.Screen name="Train" component={TrainScreen} options={{ tabBarIcon: tabIcon("dumbbell") }} />
      <Tab.Screen name="Nutrition" component={NutritionScreen} options={{ tabBarIcon: tabIcon("food-apple") }} />
      <Tab.Screen name="Progress" component={ProgressTracking} options={{ tabBarIcon: tabIcon("chart-line") }} />
      <Tab.Screen name="Profile" component={Profile} options={{ tabBarIcon: tabIcon("account") }} />
    </Tab.Navigator>
  );
};

const StackNavigator = () => (
  <NavigationContainer theme={theme}>
    <Stack.Navigator
      screenOptions={{
        headerTintColor: colors.accent,
        headerTitleStyle: { color: colors.text, fontFamily: fonts.headingMedium, fontSize: 21 },
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
      }}
    >
      <Stack.Screen name="Main" component={Tabs} options={{ headerShown: false }} />
      <Stack.Screen name="Login" component={Login} options={{ title: "" }} />
      <Stack.Screen name="Signup" component={Signup} options={{ title: "" }} />
      <Stack.Screen name="Workout" component={WorkoutScreen} options={{ title: "", headerTransparent: true, headerStyle: { backgroundColor: "transparent" } }} />
      <Stack.Screen name="Fit" component={FitScreen} options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="Rest" component={RestScreen} options={{ headerShown: false, gestureEnabled: false, animation: "fade" }} />
      <Stack.Screen name="CustomWorkout" component={CustomWorkout} options={{ title: "Add exercises" }} />
      <Stack.Screen name="StartWorkout" component={StartWorkout} options={{ title: "My plan" }} />
      <Stack.Screen name="GoalAchievement" component={GoalAchievement} options={{ title: "Goals" }} />
      <Stack.Screen name="PerformanceAnalytics" component={PerformanceAnalytics} options={{ title: "Performance" }} />
      <Stack.Screen name="BiceupCheck" component={BicepCurlCheck} options={{ title: "Form check" }} />
      <Stack.Screen name="RecoveryZone" component={RecoveryZoneScreen} options={{ title: "Recovery" }} />
      <Stack.Screen name="RecoveryExercises" component={RecoveryExercises} options={{ title: "" }} />
      <Stack.Screen name="ChatBot" component={ChatBot} options={{ title: "Coach" }} />
      <Stack.Screen name="Calorieplanner" component={CaloriePlanner} options={{ title: "Calorie planner" }} />
    </Stack.Navigator>
  </NavigationContainer>
);

export default StackNavigator;
