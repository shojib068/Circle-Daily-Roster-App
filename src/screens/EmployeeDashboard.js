import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from "react-native";
import { useAuth } from "../context/AuthContext";
import { getApprovedShiftsForEmployee } from "../services/firestoreService";

export default function EmployeeDashboard() {
  const { firebaseUser, profile } = useAuth();
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const s = await getApprovedShiftsForEmployee(firebaseUser.uid);
    setShifts(s);
    setLoading(false);
  }, [firebaseUser.uid]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Approved Schedule</Text>
      <Text style={styles.sub}>{profile.department}</Text>
      <FlatList
        data={shifts}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.date}>{item.date}</Text>
            <Text style={styles.type}>{item.shiftType}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No approved shifts yet. Check back once your roster is approved.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 20,
  },

  title: {
    backgroundColor: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
    color: "#0F172A",
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 6,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,

    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: "#E2E8F0",
  },

  sub: {
    backgroundColor: "#FFFFFF",
    color: "#64748B",
    fontSize: 14,
    fontWeight: "600",
    paddingHorizontal: 18,
    paddingBottom: 18,
    paddingTop: 2,
    marginBottom: 18,

    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: "#E2E8F0",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.06,
    shadowRadius: 7,
    elevation: 3,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",

    backgroundColor: "#FFFFFF",
    paddingVertical: 17,
    paddingHorizontal: 18,
    marginBottom: 10,

    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E2E8F0",

    shadowColor: "#0F172A",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },

  date: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0F172A",
  },

  type: {
    backgroundColor: "#EFF6FF",
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "800",
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    overflow: "hidden",
  },

  empty: {
    backgroundColor: "#FFFFFF",
    color: "#64748B",
    textAlign: "center",
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "500",

    paddingHorizontal: 25,
    paddingVertical: 25,
    borderRadius: 16,

    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
});
