import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { useAppTheme } from '../themes/ThemeProvider';
import { useTenantStore } from '../stores/useTenantStore';
import { useCartStore } from '../stores/useCartStore';
import { formatCurrency } from '../utils/format';
import type { CartItem } from '../types';

interface CartItemCardProps {
  item: CartItem;
}

export function CartItemCard({ item }: CartItemCardProps) {
  const theme = useAppTheme();
  const { getSettings } = useTenantStore();
  const { updateQuantity, removeItem } = useCartStore();
  const settings = getSettings();

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.sm,
        marginBottom: theme.spacing.sm,
        ...theme.shadows.small,
      }}
    >
      <Image
        source={{ uri: item.imageUrl }}
        style={{
          width: 80,
          height: 80,
          borderRadius: theme.borderRadius.md,
        }}
        contentFit="cover"
        transition={200}
      />
      <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
        <Text
          style={{
            fontSize: theme.typography.bodySmall,
            fontWeight: '600',
            color: theme.colors.text,
          }}
          numberOfLines={2}
        >
          {item.name}
        </Text>
        {item.variantName && (
          <Text
            style={{
              fontSize: theme.typography.caption,
              color: theme.colors.textSecondary,
              marginTop: 2,
            }}
          >
            {item.variantName}
          </Text>
        )}
        <Text
          style={{
            fontSize: theme.typography.bodySmall,
            fontWeight: '700',
            color: theme.colors.primary,
            marginTop: 4,
          }}
        >
          {formatCurrency(item.price * item.quantity, settings.currencySymbol)}
        </Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: 8,
            justifyContent: 'space-between',
          }}
        >
          {/* Quantity Controls */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.borderRadius.md,
            }}
          >
            <TouchableOpacity
              onPress={() => updateQuantity(item.id, item.quantity - 1)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}
            >
              <Text style={{ fontSize: 16, color: theme.colors.text, fontWeight: '600' }}>−</Text>
            </TouchableOpacity>
            <Text
              style={{
                fontSize: theme.typography.bodySmall,
                fontWeight: '600',
                color: theme.colors.text,
                paddingHorizontal: 12,
              }}
            >
              {item.quantity}
            </Text>
            <TouchableOpacity
              onPress={() => updateQuantity(item.id, item.quantity + 1)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}
            >
              <Text style={{ fontSize: 16, color: theme.colors.text, fontWeight: '600' }}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Remove Button */}
          <TouchableOpacity onPress={() => removeItem(item.id)} style={{ padding: 4 }}>
            <Text style={{ color: theme.colors.error, fontSize: 13, fontWeight: '500' }}>
              Remove
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
