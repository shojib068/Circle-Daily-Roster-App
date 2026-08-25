import React, { useEffect, useState, useCallback, useMemo } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TextInput } from "react-native";
import { useAuth } from "../context/AuthContext";
import { getShiftsByDepartment } from "../services/firestoreService";

export default function DepartmentGridScreen() {
  const { profile } = useAuth();
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEmployee, setFilterEmployee] = useState("");
  const [filterDate, setFilterDate] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const s = await getShiftsByDepartment(profile.department);
    s.sort((a, b) => (a.date > b.date ? 1 : -1));
    setShifts(s);
    setLoading(false);
  }, [profile.department]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return shifts.filter((s) => {
      const matchesEmployee = filterEmployee
        ? s.employeeName.toLowerCase().includes(filterEmployee.toLowerCase())
        : true;
      const matchesDate = filterDate ? s.date.includes(filterDate) : true;
      return matchesEmployee && matchesDate;
    });
  }, [shifts, filterEmployee, filterDate]);

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{profile.department} — Full Roster</Text>

      <View style={styles.filters}>
        <TextInput
          style={styles.input}
          placeholder="Filter by employee name"
          value={filterEmployee}
          onChangeText={setFilterEmployee}
        />
        <TextInput
          style={styles.input}
          placeholder="Filter by date (YYYY-MM-DD or partial)"
          value={filterDate}
          onChangeText={setFilterDate}
        />
      </View>

      <View style={styles.headerRow}>
        <Text style={[styles.headerCell, { flex: 1.2 }]}>Date</Text>
        <Text style={[styles.headerCell, { flex: 1 }]}>Shift</Text>
        <Text style={[styles.headerCell, { flex: 1.5 }]}>Employee</Text>
        <Text style={[styles.headerCell, { flex: 1 }]}>Roster</Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={{ flex: 1.2 }}>{item.date}</Text>
            <Text style={{ flex: 1 }}>{item.shiftType}</Text>
            <Text style={{ flex: 1.5 }}>{item.employeeName}</Text>
            <Text style={{ flex: 1, fontSize: 11, color: "#888" }}>{item.status}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No shifts match your filters.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 14,
    paddingTop: 18,
  },

  title: {
    fontSize: 23,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 16,
    letterSpacing: 0.2,
  },

  filters: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,

    borderWidth: 1,
    borderColor: "#E2E8F0",

    shadowColor: "#0F172A",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },

  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 11,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#0F172A",
    marginBottom: 9,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0F172A",
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 10,

    borderBottomWidth: 2,
    borderBottomColor: "#2563EB",
  },

  headerCell: {
    fontSize: 11,
    fontWeight: "800",
    color: "#FFFFFF",
    textTransform: "uppercase",
    letterSpacing: 0.7,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    minHeight: 58,
    paddingVertical: 10,
    paddingHorizontal: 10,
    marginBottom: 1,

    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: "#E2E8F0",
  },

  empty: {
    textAlign: "center",
    marginTop: 35,
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    color: "#64748B",
    fontSize: 14,
    fontWeight: "600",
  },
});