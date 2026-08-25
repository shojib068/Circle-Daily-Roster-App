import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View, Image, Text } from "react-native";

import { useAuth } from "../context/AuthContext";

import LoginScreen from "../screens/LoginScreen";
import SignupScreen from "../screens/SignupScreen";
import VerifyEmailScreen from "../screens/VerifyEmailScreen";
import HomeScreen from "../screens/HomeScreen";
import TLRosterScreen from "../screens/TLRosterScreen";
import DeptHeadApprovalScreen from "../screens/DeptHeadApprovalScreen";
import EmployeeDashboard from "../screens/EmployeeDashboard";
import DepartmentGridScreen from "../screens/DepartmentGridScreen";
import ExchangeRequestScreen from "../screens/ExchangeRequestScreen";
import TLExchangeApprovalScreen from "../screens/TLExchangeApprovalScreen";
import DeptHeadExchangeApprovalScreen from "../screens/DeptHeadExchangeApprovalScreen";

const Stack = createNativeStackNavigator();

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
    </Stack.Navigator>
  );
}

function MainStack() {
  return (
    <Stack.Navigator  screenOptions={{
    headerTitle: ({ children }) => (
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Image
          source={require("../assets/logo.jpg")}
          style={{ width: 36, height: 36, marginRight: 10 }}
          resizeMode="contain"
        />
        <Text style={{ fontSize: 17, fontWeight: "700", color: "#0F172A" }}>
          {children}
        </Text>
      </View>
    ),
  }}>
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: "Duty Roster" }} />
      <Stack.Screen name="TLRoster" component={TLRosterScreen} options={{ title: "Roster" }} />
      <Stack.Screen
        name="DeptHeadApproval"
        component={DeptHeadApprovalScreen}
        options={{ title: "Approve Rosters" }}
      />
      <Stack.Screen
        name="EmployeeDashboard"
        component={EmployeeDashboard}
        options={{ title: "My Schedule" }}
      />
      <Stack.Screen
        name="DepartmentGrid"
        component={DepartmentGridScreen}
        options={{ title: "Department Roster" }}
      />
      <Stack.Screen
        name="ExchangeRequest"
        component={ExchangeRequestScreen}
        options={{ title: "Shift Exchange" }}
      />
      <Stack.Screen
        name="TLExchangeApproval"
        component={TLExchangeApprovalScreen}
        options={{ title: "L1 Approval" }}
      />
      <Stack.Screen
        name="DeptHeadExchangeApproval"
        component={DeptHeadExchangeApprovalScreen}
        options={{ title: "L2 Approval" }}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { firebaseUser, profile, loading, isEmailVerified } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!firebaseUser ? (
        <AuthStack />
      ) : !isEmailVerified ? (
        <VerifyEmailScreen />
      ) : !profile ? (
        // profile doc still loading right after signup
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <MainStack />
      )}
    </NavigationContainer>
  );
}
