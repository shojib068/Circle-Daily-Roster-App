import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useAuth } from "../context/AuthContext";
import { SHIFT_TYPES } from "../constants/roles";
import {
  createRosterDraft,
  getRostersByDepartment,
  submitRoster,
  addShift,
  deleteShift,
  getShiftsByRoster,
  getUsersByDepartment,
} from "../services/firestoreService";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

export default function TLRosterScreen() {
  const { profile, firebaseUser } = useAuth();
  const [rosters, setRosters] = useState([]);
  const [selectedRoster, setSelectedRoster] = useState(null);
  const [shifts, setShifts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // new-shift form state
  const [date, setDate] = useState("");
  const [shiftType, setShiftType] = useState(SHIFT_TYPES[0]);
  const [employeeId, setEmployeeId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const [rosterList, empList] = await Promise.all([
      getRostersByDepartment(profile.department),
      getUsersByDepartment(profile.department),
    ]);
    setRosters(rosterList);
    setEmployees(empList);
    if (empList[0]) setEmployeeId(empList[0].uid || empList[0].id);
    setLoading(false);
  }, [profile.department]);

  useEffect(() => {
    load();
  }, [load]);

  async function openRoster(roster) {
    setSelectedRoster(roster);
    const s = await getShiftsByRoster(roster.id);
    setShifts(s);
  }

  async function handleCreateDraft() {
    const now = new Date();
    const id = await createRosterDraft({
      department: profile.department,
      month: MONTHS[now.getMonth()],
      year: now.getFullYear(),
      createdBy: firebaseUser.uid,
      createdByName: profile.name,
    });
    await load();
    Alert.alert("Draft created", `New roster draft for ${MONTHS[now.getMonth()]} ${now.getFullYear()}`);
  }

  async function handleAddShift() {
    if (!date || !employeeId) {
      Alert.alert("Missing info", "Please enter a date (YYYY-MM-DD) and pick an employee.");
      return;
    }
    const emp = employees.find((e) => (e.uid || e.id) === employeeId);
    await addShift({
      rosterId: selectedRoster.id,
      department: profile.department,
      date,
      shiftType,
      employeeId,
      employeeName: emp?.name || "Unknown",
    });
    const s = await getShiftsByRoster(selectedRoster.id);
    setShifts(s);
    setDate("");
  }

  async function handleRemoveShift(shiftId) {
    await deleteShift(shiftId);
    const s = await getShiftsByRoster(selectedRoster.id);
    setShifts(s);
  }

  async function handleSubmit() {
    await submitRoster(selectedRoster.id);
    Alert.alert("Submitted", "Roster sent to Department Head for approval.");
    await load();
    setSelectedRoster(null);
  }

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  if (!selectedRoster) {
    return (
      <View style={styles.container}>
        <TouchableOpacity style={styles.button} onPress={handleCreateDraft}>
          <Text style={styles.buttonText}>+ New Roster Draft</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Existing Rosters</Text>
        <FlatList
          data={rosters}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.rosterRow} onPress={() => openRoster(item)}>
              <Text style={styles.rosterText}>
                {item.month} {item.year}
              </Text>
              <Text style={styles.statusBadge(item.status)}>{item.status}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No rosters yet. Create one above.</Text>}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => setSelectedRoster(null)}>
        <Text style={styles.back}>{"< Back to rosters"}</Text>
      </TouchableOpacity>
      <Text style={styles.title}>
        {selectedRoster.month} {selectedRoster.year} — {selectedRoster.status}
      </Text>

      {selectedRoster.status === "draft" && (
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Date (YYYY-MM-DD)"
            value={date}
            onChangeText={setDate}
          />
          <View style={styles.pickerWrap}>
            <Picker selectedValue={shiftType} onValueChange={setShiftType}>
              {SHIFT_TYPES.map((s) => (
                <Picker.Item key={s} label={s} value={s} />
              ))}
            </Picker>
          </View>
          <View style={styles.pickerWrap}>
            <Picker selectedValue={employeeId} onValueChange={setEmployeeId}>
              {employees.map((e) => (
                <Picker.Item key={e.uid || e.id} label={e.name} value={e.uid || e.id} />
              ))}
            </Picker>
          </View>
          <TouchableOpacity style={styles.button} onPress={handleAddShift}>
            <Text style={styles.buttonText}>Add Shift Assignment</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        style={{ marginTop: 16 }}
        data={shifts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.shiftRow}>
            <Text>
              {item.date} · {item.shiftType} · {item.employeeName}
            </Text>
            {selectedRoster.status === "draft" && (
              <TouchableOpacity onPress={() => handleRemoveShift(item.id)}>
                <Text style={{ color: "#dc2626" }}>Remove</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No shifts added yet.</Text>}
      />

      {selectedRoster.status === "draft" && shifts.length > 0 && (
        <TouchableOpacity style={[styles.button, { backgroundColor: "#16a34a" }]} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Submit for Approval</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: "600", marginTop: 20, marginBottom: 8 },
  button: { backgroundColor: "#2563eb", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 8 },
  buttonText: { color: "#fff", fontWeight: "600" },
  rosterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14,
    backgroundColor: "#f8fafc",
    borderRadius: 8,
    marginBottom: 8,
  },
  rosterText: { fontSize: 15, fontWeight: "500" },
  statusBadge: (status) => ({
    color: status === "approved" ? "#16a34a" : status === "rejected" ? "#dc2626" : "#666",
    fontWeight: "600",
  }),
  empty: { color: "#999", textAlign: "center", marginTop: 20 },
  back: { color: "#2563eb", marginBottom: 12 },
  form: { marginTop: 8 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 12, marginBottom: 10 },
  pickerWrap: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, marginBottom: 10 },
  shiftRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
});
