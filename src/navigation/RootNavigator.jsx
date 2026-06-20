import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth, useUser } from '@clerk/expo';

import { setAuthTokenProvider } from '../config/api';
import { userApi } from '../config/api';
import useUserStore from '../store/userStore';
import { USER_ROLES, normalizeUserRole } from '../auth-space/roles';
import RoleAccessScreen from '../auth-space/screens/RoleAccessScreen';
import { Colors } from '../theme';

import StudentTabs from './StudentTabs';
import LecturerTabs from './LecturerTabs';
const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { isSignedIn, getToken } = useAuth();
  const { user: clerkUser, isLoaded } = useUser();
  const { setUser, setLoading, clear } = useUserStore();
  const userRole = normalizeUserRole(clerkUser?.publicMetadata?.role);

  // Register Clerk token provider with the API client once per token-getter identity.
  useEffect(() => {
    setAuthTokenProvider(getToken);
  }, [getToken]);

  // Fetch backend user profile on every sign-in
  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      clear();
      return;
    }

    // Guards against this effect's async work resolving after the component
    // has moved on (e.g. user signed out mid-request, or the effect re-ran
    // because clerkUser became available) and clobbering newer state.
    let cancelled = false;

    setLoading(true);
    userApi
      .getMe()
      .then((data) => {
        if (!cancelled) setUser(data);
      })
      .catch((err) => {
        console.error('GET /users/me failed:', err?.response?.status, err?.message);
        // If /users/me fails (user not onboarded yet) try onboarding
        if (clerkUser) {
          const [firstName, ...rest] = (clerkUser.fullName || '').split(' ');
          userApi
            .onboard({
              email: clerkUser.primaryEmailAddress?.emailAddress ?? '',
              firstName: firstName ?? '',
              lastName: rest.join(' ') ?? '',
              role: 'ROLE_STUDENT', // default; lecturer accounts pre-created by admin
            })
            .then((data) => {
              if (!cancelled) setUser(data);
            })
            .catch((onboardErr) => {
              console.error(
                'POST /users/onboard failed:',
                onboardErr?.response?.status,
                onboardErr?.response?.data ?? onboardErr?.message
              );
              if (!cancelled) setLoading(false);
            });
        } else if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isSignedIn, isLoaded, clerkUser?.id]);

  if (!isLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primaryAccent} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {userRole === USER_ROLES.LECTURER ? (
          <Stack.Screen name="LecturerTabs" component={LecturerTabs} />
        ) : userRole === USER_ROLES.STUDENT ? (
          <Stack.Screen name="StudentTabs" component={StudentTabs} />
        ) : (
          <Stack.Screen name="RoleAccess" component={RoleAccessScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryBackground,
  },
});
