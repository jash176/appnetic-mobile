import React from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../themes/ThemeProvider';
import { useTenantStore } from '../stores/useTenantStore';
import { formatCurrency } from '../utils/format';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  variant?: 'grid' | 'horizontal';
}

const SCREEN_WIDTH = Dimensions.get('window').width;

export function ProductCard({ product, variant = 'grid' }: ProductCardProps) {
  const theme = useAppTheme();
  const router = useRouter();
  const { getSettings } = useTenantStore();
  const settings = getSettings();

  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const handlePress = () => {
    router.push(`/product/${product.id}`);
  };

  if (variant === 'horizontal') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.7}
        style={{
          flexDirection: 'row',
          backgroundColor: theme.colors.surface,
          borderRadius: theme.borderRadius.lg,
          overflow: 'hidden',
          ...theme.shadows.small,
          marginBottom: theme.spacing.sm,
        }}
      >
        <Image
          source={{ uri: product.images[0] }}
          style={{ width: 120, height: 120 }}
          contentFit="cover"
          placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
          transition={200}
        />
        <View style={{ flex: 1, padding: theme.spacing.md }}>
          <Text
            style={{ fontSize: theme.typography.bodySmall, color: theme.colors.textSecondary }}
            numberOfLines={1}
          >
            {product.categoryName}
          </Text>
          <Text
            style={{
              fontSize: theme.typography.body,
              fontWeight: '600',
              color: theme.colors.text,
              marginTop: 2,
            }}
            numberOfLines={2}
          >
            {product.name}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
            <Text style={{ color: '#f59e0b', fontSize: 12 }}>★ {product.rating}</Text>
            <Text style={{ color: theme.colors.textLight, fontSize: 12, marginLeft: 4 }}>
              ({product.reviewCount})
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
            <Text
              style={{
                fontSize: theme.typography.body,
                fontWeight: '700',
                color: theme.colors.primary,
              }}
            >
              {formatCurrency(product.price, settings.currencySymbol)}
            </Text>
            {product.compareAtPrice && (
              <Text
                style={{
                  fontSize: theme.typography.bodySmall,
                  color: theme.colors.textLight,
                  textDecorationLine: 'line-through',
                  marginLeft: 8,
                }}
              >
                {formatCurrency(product.compareAtPrice, settings.currencySymbol)}
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  // Grid variant
  const cardWidth = (SCREEN_WIDTH - 48) / 2;

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      style={{
        width: cardWidth,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.lg,
        overflow: 'hidden',
        ...theme.shadows.small,
        marginBottom: theme.spacing.md,
      }}
    >
      <View>
        <Image
          source={{ uri: product.images[0] }}
          style={{ width: '100%', height: cardWidth * 1.1 }}
          contentFit="cover"
          placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
          transition={200}
        />
        {discount > 0 && (
          <View
            style={{
              position: 'absolute',
              top: 8,
              left: 8,
              backgroundColor: theme.colors.error,
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: theme.borderRadius.sm,
            }}
          >
            <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>
              -{discount}%
            </Text>
          </View>
        )}
        {!product.inStock && (
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: 'rgba(0,0,0,0.6)',
              paddingVertical: 4,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>Out of Stock</Text>
          </View>
        )}
      </View>
      <View style={{ padding: theme.spacing.sm }}>
        <Text
          style={{
            fontSize: theme.typography.caption,
            color: theme.colors.textSecondary,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
          }}
          numberOfLines={1}
        >
          {product.categoryName}
        </Text>
        <Text
          style={{
            fontSize: theme.typography.bodySmall,
            fontWeight: '600',
            color: theme.colors.text,
            marginTop: 2,
          }}
          numberOfLines={2}
        >
          {product.name}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
          <Text style={{ color: '#f59e0b', fontSize: 11 }}>★ {product.rating}</Text>
          <Text style={{ color: theme.colors.textLight, fontSize: 11, marginLeft: 3 }}>
            ({product.reviewCount})
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
          <Text
            style={{
              fontSize: theme.typography.bodySmall,
              fontWeight: '700',
              color: theme.colors.primary,
            }}
          >
            {formatCurrency(product.price, settings.currencySymbol)}
          </Text>
          {product.compareAtPrice && (
            <Text
              style={{
                fontSize: theme.typography.caption,
                color: theme.colors.textLight,
                textDecorationLine: 'line-through',
                marginLeft: 6,
              }}
            >
              {formatCurrency(product.compareAtPrice, settings.currencySymbol)}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}
