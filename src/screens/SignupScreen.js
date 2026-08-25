import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Image
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useAuth } from "../context/AuthContext";
import { ROLE_LIST } from "../constants/roles";

export default function SignupScreen({ navigation }) {
  const { signup } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState(ROLE_LIST[3]); // default: Employee
  const [department, setDepartment] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSignup() {
    if (!name || !email || !password || !department) {
      Alert.alert("Missing info", "Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Weak password", "Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Password mismatch", "Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      await signup({ name, email: email.trim(), password, role, department: department.trim() });
      Alert.alert(
        "Verify your email",
        "We've sent a verification link to your email. Please verify before logging in."
      );
      // AppNavigator will show the VerifyEmail screen automatically since user is now signed in.
    } catch (err) {
      Alert.alert("Signup failed", friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image
  source={require("../assets/logo.jpg")}
  style={styles.logo}
  resizeMode="contain"
/>
      <Text style={styles.title}>Create Account</Text>

      <TextInput style={styles.input} placeholder="Full Name" value={name} onChangeText={setName} />
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password (min 6 characters)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TextInput
        style={styles.input}
        placeholder="Confirm Password"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />
      <TextInput
        style={styles.input}
        placeholder="Department (e.g. Operations)"
        value={department}
        onChangeText={setDepartment}
      />

      <Text style={styles.label}>Role</Text>
      <View style={styles.pickerWrap}>
        <Picker selectedValue={role} onValueChange={setRole}>
          {ROLE_LIST.map((r) => (
            <Picker.Item key={r} label={r} value={r} />
          ))}
        </Picker>
      </View>
      <Text style={styles.hint}>

      </Text>

      <TouchableOpacity style={styles.button} onPress={handleSignup} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign Up</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text style={styles.link}>Already have an account? Log in</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function friendlyError(err) {
  const code = err?.code || "";
  if (code.includes("email-already-in-use")) return "That email is already registered.";
  if (code.includes("invalid-email")) return "Please enter a valid email address.";
  if (code.includes("weak-password")) return "Password is too weak.";
  return err.message || "Something went wrong.";
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  title: { fontSize: 26, fontWeight: "700", textAlign: "center", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 6 },
  pickerWrap: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, marginBottom: 6 },
  hint: { fontSize: 12, color: "#888", marginBottom: 16 },
  button: {
    backgroundColor: "#2563eb",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
    marginTop: 8,
  },
  logo: {
  width: 120,
  height: 120,
  alignSelf: "center",
  marginBottom: 20,
},
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  link: { color: "#2563eb", textAlign: "center", marginTop: 16 },
});
