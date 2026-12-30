import { useAuth } from "@/context/auth-context";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function Index() {
  const { user, signOut } = useAuth();
  return (
    <View style={styles.container}>
      <Text>Signed in as {user?.name}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={signOut}
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
        ]}
      >
        <Text style={styles.buttonText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  button: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderCurve: "continuous",
    backgroundColor: "#0072DE",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPressed: {
    backgroundColor: "#00294F",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },
});
