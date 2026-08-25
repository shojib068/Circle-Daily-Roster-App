import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator, Alert } from "react-native";
import { useAuth } from "../context/AuthContext";
import { getExchangeRequestsByStatus, decideExchangeL1 } from "../services/firestoreService";

export default function TLExchangeApprovalScreen() {
  const { profile } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await getExchangeRequestsByStatus(profile.department, "pending_l1");
    setRequests(list);
    setLoading(false);
  }, [profile.department]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDecision(req, approve) {
    await decideExchangeL1(req.id, approve, profile.name);
    Alert.alert(
      approve ? "Approved (L1)" : "Rejected",
      approve ? "Sent to Department Head for final approval." : "The request was rejected."
    );
    await load();
  }

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Exchange Requests — L1 Review</Text>
      <FlatList
        data={requests}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.line}>
              {item.requesterName} ({item.requesterShiftDate}) ↔ {item.targetName} ({item.targetShiftDate})
            </Text>
            <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: "#16a34a" }]}
                onPress={() => handleDecision(item, true)}
              >
                <Text style={styles.btnText}>Approve</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: "#dc2626" }]}
                onPress={() => handleDecision(item, false)}
              >
                <Text style={styles.btnText}>Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No pending exchange requests.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 16 },
  card: { backgroundColor: "#f8fafc", borderRadius: 10, padding: 14, marginBottom: 10 },
  line: { fontSize: 14 },
  btn: { flex: 1, borderRadius: 8, padding: 10, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "600" },
  empty: { color: "#999", textAlign: "center", marginTop: 30 },
});
