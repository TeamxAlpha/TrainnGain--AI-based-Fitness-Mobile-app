import React from "react";
import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import { Loading } from "../components/ui";
import { colors } from "../theme";

const ChatBot = () => (
  <View style={styles.container}>
    <WebView
      source={{ uri: "https://www.chatbase.co/chatbot-iframe/TeYJ60rBFPa9aABFYZDfv" }}
      startInLoadingState
      renderLoading={() => <View style={styles.loading}><Loading /></View>}
    />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loading: { ...StyleSheet.absoluteFill, backgroundColor: colors.background, justifyContent: "center" },
});

export default ChatBot;
