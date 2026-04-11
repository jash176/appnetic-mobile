import { Tabs } from 'expo-router';
import React from 'react';
import { View, Text } from 'react-native';
import { HapticTab } from '@/components/haptic-tab';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import { useCartStore } from '@/src/stores/useCartStore';
import { useTenantStore } from '@/src/stores/useTenantStore';

function TabIcon({ name, color, size = 24 }: { name: string; color: string; size?: number }) {
  const icons: Record<string, string> = {
    home: '🏠',
    products: '🛍️',
    cart: '🛒',
    profile: '👤',
  };
  return <Text style={{ fontSize: size - 4 }}>{icons[name] || '●'}</Text>;
}

export default function TabLayout() {
  const theme = useAppTheme();
  const cartItemCount = useCartStore((s) => s.getItemCount());
  const { getFeatures } = useTenantStore();
  const features = getFeatures();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textLight,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.borderLight,
          borderTopWidth: 1,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabIcon name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: 'Shop',
          tabBarIcon: ({ color }) => <TabIcon name="products" color={color} />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          tabBarIcon: ({ color }) => (
            <View>
              <TabIcon name="cart" color={color} />
              {cartItemCount > 0 && (
                <View
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -10,
                    backgroundColor: theme.colors.error,
                    borderRadius: 10,
                    width: 18,
                    height: 18,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>
                    {cartItemCount > 9 ? '9+' : cartItemCount}
                  </Text>
                </View>
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabIcon name="profile" color={color} />,
        }}
      />
    </Tabs>
  );
}
