import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import { useTenantStore } from '@/src/stores/useTenantStore';
import { LoadingScreen } from '@/src/components/LoadingScreen';
import { EmptyState } from '@/src/components/EmptyState';
import { getOrderById } from '@/src/services/orders';
import { formatCurrency, formatDate, capitalize, getOrderStatusColor } from '@/src/utils/format';
import type { Order } from '@/src/types';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { getSettings } = useTenantStore();
  const settings = getSettings();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    if (!id) return;
    setIsLoading(true);
    const data = await getOrderById(id);
    setOrder(data);
    setIsLoading(false);
  };

  if (isLoading) {
    return <LoadingScreen message="Loading order..." />;
  }

  if (!order) {
    return (
      <EmptyState
        icon="📋"
        title="Order Not Found"
        message="This order could not be found."
      />
    );
  }

  const statusColor = getOrderStatusColor(order.status);

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: `Order ${order.orderNumber}`,
          headerBackTitle: 'Back',
          headerTintColor: theme.colors.text,
          headerStyle: { backgroundColor: theme.colors.background },
        }}
      />
      <ScrollView
        style={{ flex: 1, backgroundColor: theme.colors.background }}
        contentContainerStyle={{
          padding: theme.spacing.md,
          paddingBottom: insets.bottom + theme.spacing.xl,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Status */}
        <View
          style={{
            backgroundColor: theme.colors.surface,
            borderRadius: theme.borderRadius.lg,
            padding: theme.spacing.md,
            ...theme.shadows.small,
            marginBottom: theme.spacing.md,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: theme.typography.body, fontWeight: '600', color: theme.colors.text }}>
              {order.orderNumber}
            </Text>
            <View
              style={{
                backgroundColor: `${statusColor}20`,
                paddingHorizontal: 12,
                paddingVertical: 4,
                borderRadius: theme.borderRadius.full,
              }}
            >
              <Text style={{ color: statusColor, fontSize: 13, fontWeight: '600' }}>
                {capitalize(order.status)}
              </Text>
            </View>
          </View>
          <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.caption, marginTop: 4 }}>
            Placed on {formatDate(order.createdAt)}
          </Text>
        </View>

        {/* Items */}
        <View
          style={{
            backgroundColor: theme.colors.surface,
            borderRadius: theme.borderRadius.lg,
            ...theme.shadows.small,
            marginBottom: theme.spacing.md,
            overflow: 'hidden',
          }}
        >
          <Text
            style={{
              fontSize: theme.typography.body,
              fontWeight: '600',
              color: theme.colors.text,
              padding: theme.spacing.md,
              borderBottomWidth: 1,
              borderBottomColor: theme.colors.borderLight,
            }}
          >
            Items ({order.items.length})
          </Text>
          {order.items.map((item) => (
            <View
              key={item.id}
              style={{
                flexDirection: 'row',
                padding: theme.spacing.md,
                borderBottomWidth: 1,
                borderBottomColor: theme.colors.borderLight,
              }}
            >
              <Image
                source={{ uri: item.imageUrl }}
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: theme.borderRadius.md,
                }}
                contentFit="cover"
              />
              <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
                <Text style={{ fontSize: theme.typography.bodySmall, fontWeight: '500', color: theme.colors.text }}>
                  {item.name}
                </Text>
                <Text style={{ fontSize: theme.typography.caption, color: theme.colors.textSecondary, marginTop: 2 }}>
                  Qty: {item.quantity}
                </Text>
                <Text style={{ fontSize: theme.typography.bodySmall, fontWeight: '600', color: theme.colors.primary, marginTop: 2 }}>
                  {formatCurrency(item.price * item.quantity, settings.currencySymbol)}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Order Summary */}
        <View
          style={{
            backgroundColor: theme.colors.surface,
            borderRadius: theme.borderRadius.lg,
            padding: theme.spacing.md,
            ...theme.shadows.small,
            marginBottom: theme.spacing.md,
          }}
        >
          <Text
            style={{
              fontSize: theme.typography.body,
              fontWeight: '600',
              color: theme.colors.text,
              marginBottom: theme.spacing.md,
            }}
          >
            Order Summary
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.bodySmall }}>Subtotal</Text>
            <Text style={{ color: theme.colors.text, fontSize: theme.typography.bodySmall }}>
              {formatCurrency(order.subtotal, settings.currencySymbol)}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.bodySmall }}>Tax</Text>
            <Text style={{ color: theme.colors.text, fontSize: theme.typography.bodySmall }}>
              {formatCurrency(order.tax, settings.currencySymbol)}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.bodySmall }}>Shipping</Text>
            <Text style={{ color: order.shipping === 0 ? theme.colors.success : theme.colors.text, fontSize: theme.typography.bodySmall }}>
              {order.shipping === 0 ? 'FREE' : formatCurrency(order.shipping, settings.currencySymbol)}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              borderTopWidth: 1,
              borderTopColor: theme.colors.border,
              paddingTop: 12,
            }}
          >
            <Text style={{ fontSize: theme.typography.body, fontWeight: '700', color: theme.colors.text }}>Total</Text>
            <Text style={{ fontSize: theme.typography.body, fontWeight: '700', color: theme.colors.primary }}>
              {formatCurrency(order.total, settings.currencySymbol)}
            </Text>
          </View>
        </View>

        {/* Shipping Address */}
        <View
          style={{
            backgroundColor: theme.colors.surface,
            borderRadius: theme.borderRadius.lg,
            padding: theme.spacing.md,
            ...theme.shadows.small,
          }}
        >
          <Text
            style={{
              fontSize: theme.typography.body,
              fontWeight: '600',
              color: theme.colors.text,
              marginBottom: theme.spacing.sm,
            }}
          >
            Shipping Address
          </Text>
          <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.bodySmall, lineHeight: 20 }}>
            {order.shippingAddress.name}{'\n'}
            {order.shippingAddress.line1}{'\n'}
            {order.shippingAddress.line2 ? `${order.shippingAddress.line2}\n` : ''}
            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}{'\n'}
            {order.shippingAddress.country}
          </Text>
        </View>
      </ScrollView>
    </>
  );
}
