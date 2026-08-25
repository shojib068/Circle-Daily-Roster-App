import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert, ActivityIndicator } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useAuth } from "../context/AuthContext";
import {
  getApprovedShiftsForEmployee,
  getUsersByDepartment,
  getShiftsByDepartment,
  createExchangeRequest,
  getExchangeRequestsForEmployee,
} from "../services/firestoreService";

export default function ExchangeRequestScreen() {
  const { firebaseUser, profile } = useAuth();
  const [myShifts, setMyShifts] = useState([]);
  const [colleagues, setColleagues] = useState([]);
  const [colleagueShifts, setColleagueShifts] = useState([]);
  const [myRequests, setMyRequests] = useState([]);

  const [myShiftId, setMyShiftId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [targetShiftId, setTargetShiftId] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [own, users, requests] = await Promise.all([
      getApprovedShiftsForEmployee(firebaseUser.uid),
      getUsersByDepartment(profile.department),
      getExchangeRequestsForEmployee(firebaseUser.uid),
    ]);
    setMyShifts(own);
    setColleagues(users.filter((u) => (u.uid || u.id) !== firebaseUser.uid));
    setMyRequests(requests);
    if (own[0]) setMyShiftId(own[0].id);
    setLoading(false);
  }, [firebaseUser.uid, profile.department]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    async function loadColleagueShifts() {
      if (!targetId) return;
      const all = await getShiftsByDepartment(profile.department);
      const theirs = all.filter((s) => s.employeeId === targetId);
      setColleagueShifts(theirs);
      if (theirs[0]) setTargetShiftId(theirs[0].id);
    }
    loadColleagueShifts();
  }, [targetId, profile.department]);

  async function handleSubmit() {
    if (!myShiftId || !targetId || !targetShiftId) {
      Alert.alert("Missing info", "Please select your shift, a colleague, and their shift.");
      return;
    }
    const myShift = myShifts.find((s) => s.id === myShiftId);
    const colleague = colleagues.find((c) => (c.uid || c.id) === targetId);
    const targetShift = colleagueShifts.find((s) => s.id === targetShiftId);

    await createExchangeRequest({
      department: profile.department,
      requesterId: firebaseUser.uid,
      requesterName: profile.name,
      requesterShiftId: myShift.id,
      requesterShiftDate: myShift.date,
      targetId,
      targetName: colleague.name,
      targetShiftId: targetShift.id,
      targetShiftDate: targetShift.date,
    });

    Alert.alert("Request sent", "Your exchange request was sent for Team Leader approval.");
    await load();
  }

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Request a Shift Exchange</Text>

      <Text style={styles.label}>Your shift to give up</Text>
      <View style={styles.pickerWrap}>
        <Picker selectedValue={myShiftId} onValueChange={setMyShiftId}>
          {myShifts.map((s) => (
            <Picker.Item key={s.id} label={`${s.date} · ${s.shiftType}`} value={s.id} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Colleague</Text>
      <View style={styles.pickerWrap}>
        <Picker selectedValue={targetId} onValueChange={setTargetId}>
          {colleagues.map((c) => (
            <Picker.Item key={c.uid || c.id} label={c.name} value={c.uid || c.id} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Their shift you want</Text>
      <View style={styles.pickerWrap}>
        <Picker selectedValue={targetShiftId} onValueChange={setTargetShiftId}>
          {colleagueShifts.map((s) => (
            <Picker.Item key={s.id} label={`${s.date} · ${s.shiftType}`} value={s.id} />
          ))}
        </Picker>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Send Request</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>My Requests</Text>
      <FlatList
        data={myRequests}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={styles.reqRow}>
            <Text>
              {item.requesterShiftDate} ↔ {item.targetShiftDate} with {item.targetName}
            </Text>
            <Text style={styles.status(item.status)}>{item.status}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No requests yet.</Text>}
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
    fontSize: 21,
    fontWeight: "800",
    color: "#0F172A",
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderRadius: 16,
    marginBottom: 20,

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

  label: {
    fontSize: 13,
    fontWeight: "800",
    color: "#334155",
    marginBottom: 7,
    marginLeft: 3,
    letterSpacing: 0.2,
  },

  pickerWrap: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 13,
    marginBottom: 16,
    overflow: "hidden",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },

  button: {
    backgroundColor: "#2563EB",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,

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

  sectionTitle: {
    backgroundColor: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 24,
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,

    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  reqRow: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 15,
    paddingHorizontal: 16,
    marginBottom: 10,
    borderRadius: 14,

    borderWidth: 1,
    borderColor: "#E2E8F0",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },

  status: (s) => ({
    marginTop: 7,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    color:
      s === "approved"
        ? "#16A34A"
        : s.includes("rejected")
        ? "#DC2626"
        : "#D97706",
  }),

  empty: {
    backgroundColor: "#FFFFFF",
    color: "#64748B",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "500",
    paddingVertical: 25,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
});
