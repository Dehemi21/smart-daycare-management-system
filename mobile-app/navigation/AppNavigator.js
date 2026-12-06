
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import RoleSelectionScreen from "../screens/RoleSelectionScreen";
import TeacherLoginScreen from "../screens/TeacherLoginScreen";
import ParentLoginScreen from "../screens/ParentLoginScreen";
import ParentRegisterScreen from "../screens/ParentRegisterScreen";
import AdminLoginScreen from "../screens/AdminLoginScreen";

import TeacherDashboardScreen from "../screens/TeacherDashboardScreen";
import ParentDashboardScreen from "../screens/ParentDashboardScreen";
import AdminDashboardScreen from "../screens/AdminDashboardScreen";

import ChildRecordScreen from "../screens/ChildRecordScreen";
import TeacherAttendanceScreen from "../screens/TeacherAttendanceScreen";
import DailyActivityScreen from "../screens/DailyActivityScreen";
import PickupVerificationScreen from "../screens/PickupVerificationScreen";
import ChildHealthScreen from "../screens/ChildHealthScreen";

import ParentAttendanceScreen from "../screens/ParentAttendanceScreen";
import ParentDailyActivitiesScreen from "../screens/ParentDailyActivitiesScreen";
import PickupRequestScreen from "../screens/PickupRequestScreen";
import AuthorizedGuardianScreen from "../screens/AuthorizedGuardianScreen";

import AdminAttendanceScreen from "../screens/AdminAttendanceScreen";
import AdminAttendanceHistoryScreen from "../screens/AdminAttendanceHistoryScreen";

import StaffRecordScreen from "../screens/StaffRecordScreen";
import StaffSchedulingScreen from "../screens/StaffSchedulingScreen";

import AdminChildAttendanceDetailsScreen from "../screens/AdminChildAttendanceDetailsScreen";
import PaymentManagementScreen from "../screens/PaymentManagementScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName="RoleSelection"
                screenOptions={{ headerShown: false }}
            >
                {/* Login and Role Screens */}
                <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
                <Stack.Screen name="TeacherLogin" component={TeacherLoginScreen} />
                <Stack.Screen name="ParentLogin" component={ParentLoginScreen} />
                <Stack.Screen name="ParentRegister" component={ParentRegisterScreen} />
                <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />

                {/* Dashboard Screens */}
                <Stack.Screen name="TeacherDashboard" component={TeacherDashboardScreen} />
                <Stack.Screen name="ParentDashboard" component={ParentDashboardScreen} />
                <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />

                {/* Teacher Screens */}
                <Stack.Screen name="ChildRecord" component={ChildRecordScreen} />
                <Stack.Screen name="TeacherAttendance" component={TeacherAttendanceScreen} />
                <Stack.Screen name="DailyActivity" component={DailyActivityScreen} />
                <Stack.Screen name="PickupVerification" component={PickupVerificationScreen} />
                <Stack.Screen name="ChildHealth" component={ChildHealthScreen} />

                {/* Parent Screens */}
                <Stack.Screen name="ParentAttendance" component={ParentAttendanceScreen} />
                <Stack.Screen name="ParentDailyActivities" component={ParentDailyActivitiesScreen} />
                <Stack.Screen name="PickupRequest" component={PickupRequestScreen} />
                <Stack.Screen name="AuthorizedGuardian" component={AuthorizedGuardianScreen} />

                {/* Admin Screens */}
                <Stack.Screen name="AdminAttendance" component={AdminAttendanceScreen} />
                <Stack.Screen
                    name="AdminAttendanceHistory"
                    component={AdminAttendanceHistoryScreen}
                />
                <Stack.Screen name="StaffRecord" component={StaffRecordScreen} />
                <Stack.Screen name="StaffScheduling" component={StaffSchedulingScreen} />
                <Stack.Screen
                    name="AdminChildAttendanceDetails"
                    component={AdminChildAttendanceDetailsScreen}
                />
                <Stack.Screen
                    name="PaymentManagement"
                    component={PaymentManagementScreen}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
