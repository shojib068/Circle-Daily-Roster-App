import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../constants/roles";
import { Ionicons } from "@expo/vector-icons";

export default function HomeScreen({ navigation }) {
  const { profile, logout } = useAuth();
  const role = profile?.role;

  const items = [];

  if (role === ROLES.EMPLOYEE) {
    items.push({ label: "My Schedule", screen: "EmployeeDashboard" });
    items.push({ label: "Request Shift Exchange", screen: "ExchangeRequest" });
  }
  if (role === ROLES.TL) {
    items.push({ label: "Draft / Submit Roster", screen: "TLRoster" });
    items.push({ label: "Exchange Requests (L1 Approval)", screen: "TLExchangeApproval" });
    items.push({ label: "Department Roster Grid", screen: "DepartmentGrid" });
  }
  if (role === ROLES.DEPT_HEAD) {
    items.push({ label: "Approve Rosters", screen: "DeptHeadApproval" });
    items.push({ label: "Exchange Requests (L2 Approval)", screen: "DeptHeadExchangeApproval" });
    items.push({ label: "Department Roster Grid", screen: "DepartmentGrid" });
  }
  if (role === ROLES.ADMIN) {
    items.push({ label: "Department Roster Grid", screen: "DepartmentGrid" });
    items.push({ label: "Draft / Submit Roster", screen: "TLRoster" });
    items.push({ label: "Approve Rosters", screen: "DeptHeadApproval" });
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.greeting}>Hi, {profile?.name}</Text>
      <Text style={styles.roleTag}>
        {role} · {profile?.department}
      </Text>

      <View style={{ marginTop: 24 }}>
        {items.map((item) => (
          <TouchableOpacity
            key={item.screen}
            style={styles.card}
            onPress={() => navigation.navigate(item.screen)}
          >
            <Text style={styles.cardText}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

<TouchableOpacity style={styles.logout} onPress={logout}>
  <Ionicons name="log-out-outline" size={21} color="#FFFFFF" />
  <Text style={styles.logoutText}>Log Out</Text>
</TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 30,
  },

  greeting: {
    backgroundColor: "#FFFFFF",
    fontSize: 26,
    fontWeight: "700",
    color: "#0F172A",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 4,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },

  roleTag: {
    backgroundColor: "#FFFFFF",
    fontSize: 14,
    color: "#64748B",
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 2,
    fontWeight: "500",
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    marginBottom: 4,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },

  card: {
    backgroundColor: "#2563EB",
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginBottom: 12,

    shadowColor: "#2563EB",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.18,
    shadowRadius: 7,
    elevation: 4,
  },

  cardText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },

  logout: {
  marginTop: 24,
  backgroundColor: "#DC2626",
  borderRadius: 14,
  paddingVertical: 15,
  alignItems: "center",
  justifyContent: "center",
  flexDirection: "row",
  gap: 9,

  shadowColor: "#DC2626",
  shadowOffset: {
    width: 0,
    height: 5,
  },
  shadowOpacity: 0.3,
  shadowRadius: 8,
  elevation: 5,
},

logoutText: {
  color: "#FFFFFF",
  fontSize: 16,
  fontWeight: "800",
  letterSpacing: 0.4,
},
});