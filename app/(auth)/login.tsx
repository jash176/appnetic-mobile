import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import { useTenantStore } from '@/src/stores/useTenantStore';
import { useAuthStore } from '@/src/stores/useAuthStore';
import { login } from '@/src/services/auth';
import { ThemedButton } from '@/src/components/ThemedButton';
import { v4Uuid } from '@/src/utils/uuid';

export default function LoginScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getBranding, getFeatures } = useTenantStore();
  const { setUser, setTokens, setGuestSession } = useAuthStore();
  const branding = getBranding();
  const features = getFeatures();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    setIsLoading(true);
    try {
      const response = await login(email, password);
      await setTokens(response.token, response.refreshToken);
      setUser(response.user);
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Login Failed', 'Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestContinue = () => {
    const sessionToken = v4Uuid();
    setGuestSession(sessionToken);
    router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingHorizontal: theme.spacing.lg,
          paddingTop: insets.top,
          paddingBottom: insets.bottom + theme.spacing.lg,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={{ alignItems: 'center', marginBottom: theme.spacing.xxl }}>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: theme.colors.primary,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: theme.spacing.md,
            }}
          >
            <Text style={{ color: theme.colors.textOnPrimary, fontSize: 28, fontWeight: '700' }}>
              {branding.appName.charAt(0)}
            </Text>
          </View>
          <Text
            style={{
              fontSize: theme.typography.heading1,
              fontWeight: '700',
              color: theme.colors.text,
              textAlign: 'center',
            }}
          >
            {branding.appName}
          </Text>
          <Text
            style={{
              fontSize: theme.typography.body,
              color: theme.colors.textSecondary,
              marginTop: theme.spacing.xs,
              textAlign: 'center',
            }}
          >
            {branding.tagline}
          </Text>
        </View>

        {/* Login Form */}
        <View style={{ marginBottom: theme.spacing.lg }}>
          <Text
            style={{
              fontSize: theme.typography.heading3,
              fontWeight: '600',
              color: theme.colors.text,
              marginBottom: theme.spacing.md,
            }}
          >
            Sign In
          </Text>

          <View style={{ marginBottom: theme.spacing.md }}>
            <Text style={{ fontSize: 13, color: theme.colors.textSecondary, marginBottom: 6 }}>
              Email
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={theme.colors.textLight}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={{
                backgroundColor: theme.colors.surfaceVariant,
                borderRadius: theme.borderRadius.md,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: 14,
                fontSize: theme.typography.body,
                color: theme.colors.text,
                borderWidth: 1,
                borderColor: theme.colors.borderLight,
              }}
            />
          </View>

          <View style={{ marginBottom: theme.spacing.lg }}>
            <Text style={{ fontSize: 13, color: theme.colors.textSecondary, marginBottom: 6 }}>
              Password
            </Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor={theme.colors.textLight}
              secureTextEntry
              style={{
                backgroundColor: theme.colors.surfaceVariant,
                borderRadius: theme.borderRadius.md,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: 14,
                fontSize: theme.typography.body,
                color: theme.colors.text,
                borderWidth: 1,
                borderColor: theme.colors.borderLight,
              }}
            />
          </View>

          <ThemedButton
            title="Sign In"
            onPress={handleLogin}
            loading={isLoading}
            fullWidth
            size="lg"
          />
        </View>

        {/* Register Link */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: theme.spacing.lg }}>
          <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.bodySmall }}>
            Don't have an account?{' '}
          </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text
              style={{
                color: theme.colors.primary,
                fontSize: theme.typography.bodySmall,
                fontWeight: '600',
              }}
            >
              Sign Up
            </Text>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        {features.enableGuestCheckout && (
          <>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: theme.spacing.lg,
              }}
            >
              <View style={{ flex: 1, height: 1, backgroundColor: theme.colors.border }} />
              <Text
                style={{
                  paddingHorizontal: theme.spacing.md,
                  color: theme.colors.textLight,
                  fontSize: theme.typography.caption,
                }}
              >
                OR
              </Text>
              <View style={{ flex: 1, height: 1, backgroundColor: theme.colors.border }} />
            </View>

            <ThemedButton
              title="Continue as Guest"
              onPress={handleGuestContinue}
              variant="outline"
              fullWidth
              size="lg"
            />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
