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
import { register } from '@/src/services/auth';
import { ThemedButton } from '@/src/components/ThemedButton';

export default function RegisterScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getBranding } = useTenantStore();
  const { setUser, setTokens } = useAuthStore();
  const branding = getBranding();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      const response = await register(name, email, password);
      await setTokens(response.token, response.refreshToken);
      setUser(response.user);
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Registration Failed', 'Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = {
    backgroundColor: theme.colors.surfaceVariant,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 14,
    fontSize: theme.typography.body,
    color: theme.colors.text,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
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
          paddingTop: insets.top + theme.spacing.lg,
          paddingBottom: insets.bottom + theme.spacing.lg,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={{ marginBottom: theme.spacing.xl }}>
          <Text
            style={{
              fontSize: theme.typography.heading1,
              fontWeight: '700',
              color: theme.colors.text,
            }}
          >
            Create Account
          </Text>
          <Text
            style={{
              fontSize: theme.typography.body,
              color: theme.colors.textSecondary,
              marginTop: theme.spacing.xs,
            }}
          >
            Join {branding.appName} and start shopping
          </Text>
        </View>

        {/* Register Form */}
        <View style={{ marginBottom: theme.spacing.lg }}>
          <View style={{ marginBottom: theme.spacing.md }}>
            <Text style={{ fontSize: 13, color: theme.colors.textSecondary, marginBottom: 6 }}>
              Full Name
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="John Doe"
              placeholderTextColor={theme.colors.textLight}
              autoCapitalize="words"
              style={inputStyle}
            />
          </View>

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
              style={inputStyle}
            />
          </View>

          <View style={{ marginBottom: theme.spacing.md }}>
            <Text style={{ fontSize: 13, color: theme.colors.textSecondary, marginBottom: 6 }}>
              Password
            </Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="At least 6 characters"
              placeholderTextColor={theme.colors.textLight}
              secureTextEntry
              style={inputStyle}
            />
          </View>

          <View style={{ marginBottom: theme.spacing.lg }}>
            <Text style={{ fontSize: 13, color: theme.colors.textSecondary, marginBottom: 6 }}>
              Confirm Password
            </Text>
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Re-enter your password"
              placeholderTextColor={theme.colors.textLight}
              secureTextEntry
              style={inputStyle}
            />
          </View>

          <ThemedButton
            title="Create Account"
            onPress={handleRegister}
            loading={isLoading}
            fullWidth
            size="lg"
          />
        </View>

        {/* Login Link */}
        <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
          <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.bodySmall }}>
            Already have an account?{' '}
          </Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text
              style={{
                color: theme.colors.primary,
                fontSize: theme.typography.bodySmall,
                fontWeight: '600',
              }}
            >
              Sign In
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
