import { useAuth } from "@/context/auth-context";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Login = () => {
  const { user, signIn, isLoading } = useAuth();
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Image
        source={require("../../assets/images/icon.png")}
        style={styles.hero}
        contentFit="cover"
        contentPosition="bottom"
      />
      <SafeAreaView edges={["bottom", "left", "right"]} style={styles.content}>
        <View style={styles.welcome}>
          <Image
            source={require("../../assets/images/react-logo.png")}
            style={styles.avatar}
          />
          <Text style={styles.welcomeText}>
            Welcome back {user?.name || "Guest"}
          </Text>
        </View>
        <Text accessibilityRole="header" style={styles.title}>
          Sign in to get started
        </Text>
        <View style={styles.buttons}>
          <Pressable
            accessibilityRole="button"
            disabled={isLoading}
            onPress={() => signIn("google")}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.buttonText}>Continue with Google</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={isLoading}
            onPress={() => signIn("github")}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.buttonText}>Continue with GitHub</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default Login;

// Matches the bottom edge of icon.png so the artwork blends into the screen.
const BLUE = "#0072DE";

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BLUE,
  },
  hero: {
    flex: 1,
  },
  content: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 32,
  },
  welcome: {
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#D6E9FF",
  },
  welcomeText: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "600",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 40,
    lineHeight: 44,
    fontWeight: "700",
    letterSpacing: -1,
  },
  buttons: {
    gap: 12,
  },
  button: {
    minHeight: 56,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 16,
    borderCurve: "continuous",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPressed: {
    backgroundColor: "#D6E9FF",
  },
  buttonText: {
    color: "#00294F",
    fontSize: 17,
    fontWeight: "600",
  },
});
