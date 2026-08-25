import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator, Alert } from "react-native";
import { useAuth } from "../context/AuthContext";
import { getExchangeRequestsByStatus, decideExchangeL2 } from "../services/firestoreService";

export default function DeptHeadExchangeApprovalScreen() {
  const { profile } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await getExchangeRequestsByStatus(profile.department, "pending_l2");
    setRequests(list);
    setLoading(false);
  }, [profile.department]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDecision(req, approve) {
    await decideExchangeL2(req, approve, profile.name);
    Alert.alert(
      approve ? "Approved" : "Rejected",
      approve
        ? "The shift assignments have been swapped in the roster."
        : "The request was rejected."
    );
    await load();
  }

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Exchange Requests — Final (L2) Approval</Text>
      <FlatList
        data={requests}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.line}>
              {item.requesterName} ({item.requesterShiftDate}) ↔ {item.targetName} ({item.targetShiftDate})
            </Text>
            <Text style={styles.subline}>Already approved by TL: {item.l1By}</Text>
            <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: "#16a34a" }]}
                onPress={() => handleDecision(item, true)}
              >
                <Text style={styles.btnText}>Approve & Swap</Text>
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
        ListEmptyComponent={<Text style={styles.empty}>No requests awaiting final approval.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 20,
  },

  title: {
    backgroundColor: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderRadius: 16,
    marginBottom: 16,

    borderWidth: 1,
    borderColor: "#E2E8F0",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,

    borderWidth: 1,
    borderColor: "#E2E8F0",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.07,
    shadowRadius: 7,
    elevation: 3,
  },

  line: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    lineHeight: 23,
  },

  subline: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 8,
    fontWeight: "500",
  },

  btn: {
    flex: 1,
    borderRadius: 13,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
  },

  btnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0.2,
  },

  empty: {
    backgroundColor: "#FFFFFF",
    color: "#64748B",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "500",
    paddingVertical: 30,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
});
