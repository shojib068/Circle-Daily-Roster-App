import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator, Alert } from "react-native";
import { useAuth } from "../context/AuthContext";
import { getRostersByStatus, getShiftsByRoster, decideRoster } from "../services/firestoreService";

export default function DeptHeadApprovalScreen() {
  const { profile } = useAuth();
  const [pending, setPending] = useState([]);
  const [selected, setSelected] = useState(null);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await getRostersByStatus(profile.department, "submitted");
    setPending(list);
    setLoading(false);
  }, [profile.department]);

  useEffect(() => {
    load();
  }, [load]);

  async function open(roster) {
    setSelected(roster);
    const s = await getShiftsByRoster(roster.id);
    setShifts(s);
  }

  async function handleDecision(approve) {
    await decideRoster(selected.id, approve, profile.name);
    Alert.alert(approve ? "Approved" : "Rejected", `Roster has been ${approve ? "approved" : "rejected"}.`);
    setSelected(null);
    await load();
  }

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  if (selected) {
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={() => setSelected(null)}>
          <Text style={styles.back}>{"< Back"}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>
          {selected.month} {selected.year} — by {selected.createdByName}
        </Text>
        <FlatList
          data={shifts}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <View style={styles.shiftRow}>
              <Text>
                {item.date} · {item.shiftType} · {item.employeeName}
              </Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No shifts in this roster.</Text>}
        />
        <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#16a34a", flex: 1 }]}
            onPress={() => handleDecision(true)}
          >
            <Text style={styles.buttonText}>Approve</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#dc2626", flex: 1 }]}
            onPress={() => handleDecision(false)}
          >
            <Text style={styles.buttonText}>Reject</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rosters awaiting your approval</Text>
      <FlatList
        data={pending}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.rosterRow} onPress={() => open(item)}>
            <Text style={styles.rosterText}>
              {item.month} {item.year}
            </Text>
            <Text style={{ color: "#666" }}>by {item.createdByName}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Nothing pending right now.</Text>}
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

  back: {
    color: "#2563EB",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 12,
    paddingVertical: 4,
  },

  rosterRow: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,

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

  rosterText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 6,
  },

  shiftRow: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 8,
    borderRadius: 12,

    borderWidth: 1,
    borderColor: "#E2E8F0",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },

  empty: {
    color: "#64748B",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "500",
    marginTop: 30,
  },

  button: {
    borderRadius: 14,
    paddingVertical: 15,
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

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
});
