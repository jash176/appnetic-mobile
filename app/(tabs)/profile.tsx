import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import { useAuthStore } from '@/src/stores/useAuthStore';
import { useTenantStore } from '@/src/stores/useTenantStore';
import { useCartStore } from '@/src/stores/useCartStore';
import { ThemedButton } from '@/src/components/ThemedButton';
import { refreshTenantConfig } from '@/src/services/tenant';

export default function ProfileScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, isAuthenticated, isGuest, logout } = useAuthStore();
  const { getBranding, setConfig } = useTenantStore();
  const { clearCart } = useCartStore();
  const branding = getBranding();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          clearCart();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const handleRefreshTheme = async () => {
    try {
      const config = await refreshTenantConfig();
      setConfig(config);
      Alert.alert('Success', 'Theme refreshed successfully!');
    } catch {
      Alert.alert('Error', 'Failed to refresh theme.');
    }
  };

  const menuItems = [
    ...(isAuthenticated
      ? [
          {
            icon: '📦',
            label: 'My Orders',
            subtitle: 'Track and manage your orders',
            onPress: () => router.push('/(tabs)/profile'),
          },
          {
            icon: '📍',
            label: 'Addresses',
            subtitle: 'Manage delivery addresses',
            onPress: () => {},
          },
        ]
      : []),
    {
      icon: '🎨',
      label: 'Refresh App Theme',
      subtitle: 'Fetch latest theme configuration',
      onPress: handleRefreshTheme,
    },
    {
      icon: 'ℹ️',
      label: 'About',
      subtitle: `${branding.appName} v1.0.0`,
      onPress: () => {},
    },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + theme.spacing.md,
        paddingBottom: insets.bottom + theme.spacing.xl,
        paddingHorizontal: theme.spacing.md,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Header */}
      <View style={{ alignItems: 'center', marginBottom: theme.spacing.xl }}>
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: theme.colors.primary,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: theme.spacing.md,
          }}
        >
          <Text style={{ color: theme.colors.textOnPrimary, fontSize: 28, fontWeight: '700' }}>
            {isAuthenticated && user ? user.name.charAt(0).toUpperCase() : isGuest ? 'G' : '?'}
          </Text>
        </View>
        <Text
          style={{
            fontSize: theme.typography.heading2,
            fontWeight: '700',
            color: theme.colors.text,
          }}
        >
          {isAuthenticated && user ? user.name : isGuest ? 'Guest User' : 'Welcome'}
        </Text>
        {isAuthenticated && user && (
          <Text
            style={{
              fontSize: theme.typography.bodySmall,
              color: theme.colors.textSecondary,
              marginTop: 2,
            }}
          >
            {user.email}
          </Text>
        )}
        {isGuest && (
          <TouchableOpacity
            onPress={() => router.push('/(auth)/login')}
            style={{ marginTop: theme.spacing.sm }}
          >
            <Text
              style={{
                color: theme.colors.primary,
                fontSize: theme.typography.bodySmall,
                fontWeight: '600',
              }}
            >
              Sign in to access all features
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Menu Items */}
      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderRadius: theme.borderRadius.lg,
          ...theme.shadows.small,
          overflow: 'hidden',
        }}
      >
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={item.label}
            onPress={item.onPress}
            activeOpacity={0.7}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: theme.spacing.md,
              paddingVertical: theme.spacing.md,
              borderBottomWidth: index < menuItems.length - 1 ? 1 : 0,
              borderBottomColor: theme.colors.borderLight,
            }}
          >
            <Text style={{ fontSize: 22, marginRight: theme.spacing.md }}>{item.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: theme.typography.body,
                  fontWeight: '500',
                  color: theme.colors.text,
                }}
              >
                {item.label}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.caption,
                  color: theme.colors.textSecondary,
                  marginTop: 1,
                }}
              >
                {item.subtitle}
              </Text>
            </View>
            <Text style={{ color: theme.colors.textLight, fontSize: 18 }}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout */}
      {(isAuthenticated || isGuest) && (
        <View style={{ marginTop: theme.spacing.xl }}>
          <ThemedButton
            title={isAuthenticated ? 'Logout' : 'Sign In'}
            onPress={isAuthenticated ? handleLogout : () => router.push('/(auth)/login')}
            variant={isAuthenticated ? 'outline' : 'primary'}
            fullWidth
          />
        </View>
      )}
    </ScrollView>
  );
}
