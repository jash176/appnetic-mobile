import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import { useCartStore } from '@/src/stores/useCartStore';
import { useTenantStore } from '@/src/stores/useTenantStore';
import { CartItemCard } from '@/src/components/CartItemCard';
import { ThemedButton } from '@/src/components/ThemedButton';
import { EmptyState } from '@/src/components/EmptyState';
import { formatCurrency } from '@/src/utils/format';

export default function CartScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { items, getSubtotal, getTax, getShipping, getTotal, clearCart } = useCartStore();
  const { getSettings } = useTenantStore();
  const settings = getSettings();

  const subtotal = getSubtotal();
  const tax = getTax(settings.taxRate);
  const shipping = getShipping(settings.freeShippingThreshold);
  const total = getTotal(settings.taxRate, settings.freeShippingThreshold);

  if (items.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, paddingTop: insets.top }}>
        <EmptyState
          icon="🛒"
          title="Your Cart is Empty"
          message="Looks like you haven't added any items yet. Start browsing to find something you love!"
          actionLabel="Start Shopping"
          onAction={() => router.push('/(tabs)/products')}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background, paddingTop: insets.top }}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.md,
        }}
      >
        <Text
          style={{
            fontSize: theme.typography.heading2,
            fontWeight: '700',
            color: theme.colors.text,
          }}
        >
          Cart ({items.length})
        </Text>
        <TouchableOpacity onPress={clearCart}>
          <Text style={{ color: theme.colors.error, fontSize: theme.typography.bodySmall, fontWeight: '500' }}>
            Clear All
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.md,
          paddingBottom: 200,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Cart Items */}
        {items.map((item) => (
          <CartItemCard key={item.id} item={item} />
        ))}

        {/* Free Shipping Banner */}
        {subtotal > 0 && subtotal < settings.freeShippingThreshold && (
          <View
            style={{
              backgroundColor: theme.colors.surfaceVariant,
              borderRadius: theme.borderRadius.md,
              padding: theme.spacing.md,
              marginTop: theme.spacing.md,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.bodySmall }}>
              Add {formatCurrency(settings.freeShippingThreshold - subtotal, settings.currencySymbol)} more for
              free shipping!
            </Text>
            <View
              style={{
                height: 4,
                backgroundColor: theme.colors.border,
                borderRadius: 2,
                width: '100%',
                marginTop: 8,
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  height: '100%',
                  width: `${Math.min((subtotal / settings.freeShippingThreshold) * 100, 100)}%`,
                  backgroundColor: theme.colors.success,
                  borderRadius: 2,
                }}
              />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Order Summary */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: theme.colors.surface,
          paddingHorizontal: theme.spacing.md,
          paddingTop: theme.spacing.md,
          paddingBottom: insets.bottom + theme.spacing.md,
          borderTopWidth: 1,
          borderTopColor: theme.colors.borderLight,
          ...theme.shadows.medium,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
          <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.bodySmall }}>Subtotal</Text>
          <Text style={{ color: theme.colors.text, fontSize: theme.typography.bodySmall }}>
            {formatCurrency(subtotal, settings.currencySymbol)}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
          <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.bodySmall }}>Tax</Text>
          <Text style={{ color: theme.colors.text, fontSize: theme.typography.bodySmall }}>
            {formatCurrency(tax, settings.currencySymbol)}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
          <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.bodySmall }}>Shipping</Text>
          <Text style={{ color: shipping === 0 ? theme.colors.success : theme.colors.text, fontSize: theme.typography.bodySmall, fontWeight: '500' }}>
            {shipping === 0 ? 'FREE' : formatCurrency(shipping, settings.currencySymbol)}
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            borderTopWidth: 1,
            borderTopColor: theme.colors.border,
            paddingTop: 12,
            marginBottom: theme.spacing.md,
          }}
        >
          <Text style={{ fontSize: theme.typography.body, fontWeight: '700', color: theme.colors.text }}>
            Total
          </Text>
          <Text style={{ fontSize: theme.typography.body, fontWeight: '700', color: theme.colors.primary }}>
            {formatCurrency(total, settings.currencySymbol)}
          </Text>
        </View>
        <ThemedButton title="Proceed to Checkout" onPress={() => {}} fullWidth size="lg" />
      </View>
    </View>
  );
}
