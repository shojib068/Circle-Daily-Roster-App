import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { useAuth } from "../context/AuthContext";

export default function VerifyEmailScreen() {
  const { firebaseUser, refreshUser, resendVerification, logout } = useAuth();
  const [busy, setBusy] = useState(false);

  async function handleCheck() {
    setBusy(true);
    try {
      await refreshUser();
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    setBusy(true);
    try {
      await resendVerification();
      Alert.alert("Sent", "Verification email sent again.");
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify your email</Text>
      <Text style={styles.body}>
        We sent a verification link to {"\n"}
        <Text style={{ fontWeight: "600" }}>{firebaseUser?.email}</Text>
        {"\n\n"}Please open that email and tap the link, then come back and press "I've verified".
      </Text>

      <TouchableOpacity style={styles.button} onPress={handleCheck} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>I've verified</Text>}
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={handleResend} disabled={busy}>
        <Text style={styles.secondaryButtonText}>Resend email</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={logout}>
        <Text style={styles.link}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 24,
  },

  title: {
    backgroundColor: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    paddingTop: 22,
    paddingHorizontal: 20,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },

  body: {
    backgroundColor: "#FFFFFF",
    fontSize: 15,
    color: "#475569",
    textAlign: "center",
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
    lineHeight: 23,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },

  button: {
    backgroundColor: "#2563EB",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,

    shadowColor: "#2563EB",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.3,
  },

  secondaryButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 12,
  },

  secondaryButtonText: {
    color: "#2563EB",
    fontSize: 15,
    fontWeight: "700",
  },

  link: {
    color: "#DC2626",
    textAlign: "center",
    marginTop: 22,
    fontSize: 14,
    fontWeight: "700",
  },
});
