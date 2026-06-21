import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useSignIn } from '@clerk/expo';

import AuthHeader from '../../components/common/AuthHeader';
import AuthInput from '../../components/common/AuthInput';
import PrimaryButton from '../../components/common/PrimaryButton';
import StandardCard from '../../components/common/StandardCard';
import { Colors, Typography, Spacing } from '../../theme';
import { signInSchema, validate } from '../validation';

export default function SignInScreen({ navigation }) {
  // @clerk/expo v3 exposes `signIn` (a SignInFuture), `errors`, and `fetchStatus` —
  // there is no `isLoaded`/`setActive` on this hook in v3 (that was the legacy Core 2 API).
  const { signIn, errors, fetchStatus } = useSignIn();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const submitting = fetchStatus === 'fetching';

  const handleSignIn = async () => {
    const validationErrors = validate(signInSchema, { email, password });
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const { error } = await signIn.password({
      emailAddress: email.trim(),
      password,
    });
    if (error) return;

    if (signIn.status === 'complete') {
      await signIn.finalize({
        navigate: () => {
          // RootNavigator takes over automatically once the session is active.
        },
      });
    } else if (signIn.status === 'needs_second_factor') {
      // See https://clerk.com/docs/guides/development/custom-flows/authentication/multi-factor-authentication
    } else if (signIn.status === 'needs_client_trust') {
      const emailCodeFactor = signIn.supportedSecondFactors?.find(
        (factor) => factor.strategy === 'email_code'
      );
      if (emailCodeFactor) {
        await signIn.mfa.sendEmailCode();
      }
    } else {
      Alert.alert('Sign In Error', 'Could not complete sign in. Please try again.');
    }
  };

  const handleVerifyDevice = async () => {
    await signIn.mfa.verifyEmailCode({ code });

    if (signIn.status === 'complete') {
      await signIn.finalize({
        navigate: () => {
          // RootNavigator takes over automatically once the session is active.
        },
      });
    }
  };

  // ── Device verification step (shown the first time a user signs in from a new device) ──
  if (signIn?.status === 'needs_client_trust' || signIn?.status === 'needs_second_factor') {
    return (
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <AuthHeader
            title="Verify it's you"
            subtitle="Enter the code we just emailed you to confirm this device."
          />
          <StandardCard>
            <AuthInput
              label="Verification code"
              value={code}
              onChangeText={setCode}
              placeholder="123456"
              icon="lock"
              keyboardType="number-pad"
              error={errors?.fields?.code?.message}
            />
            <PrimaryButton
              label="Verify"
              onPress={handleVerifyDevice}
              loading={submitting}
              disabled={!code}
            />
            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() => signIn.mfa.sendEmailCode()}
            >
              <Text style={styles.linkText}>Resend code</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkBtn} onPress={() => signIn.reset()}>
              <Text style={styles.linkText}>Start over</Text>
            </TouchableOpacity>
          </StandardCard>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <AuthHeader title="SmartPresence" subtitle="Sign in to continue" />

        <StandardCard>
          <AuthInput
            label="Email address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@university.edu"
            icon="mail"
            keyboardType="email-address"
            returnKeyType="next"
            error={fieldErrors.email || errors?.fields?.identifier?.message}
          />
          <AuthInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            icon="lock"
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={handleSignIn}
            error={fieldErrors.password || errors?.fields?.password?.message}
          />

          <TouchableOpacity
            style={styles.forgotBtn}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={styles.linkText}>Forgot password?</Text>
          </TouchableOpacity>

          <PrimaryButton
            label="Sign In"
            onPress={handleSignIn}
            loading={submitting}
            style={styles.submitBtn}
          />
        </StandardCard>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
            <Text style={styles.footerLink}>Sign up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.primaryBackground,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  submitBtn: {
    marginTop: Spacing.sm,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: Spacing.md,
    marginTop: -Spacing.xs,
  },
  linkBtn: {
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  linkText: {
    ...Typography.bodyMedium,
    color: Colors.primaryAccent,
    fontFamily: 'Lato_700Bold',
    fontSize: 13,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.lg,
  },
  footerText: {
    ...Typography.bodyMedium,
    color: Colors.secondaryText,
  },
  footerLink: {
    ...Typography.bodyMedium,
    color: Colors.primaryAccent,
    fontFamily: 'Lato_700Bold',
  },
});
