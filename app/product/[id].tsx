import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import { useTenantStore } from '@/src/stores/useTenantStore';
import { useCartStore } from '@/src/stores/useCartStore';
import { useWishlistStore } from '@/src/stores/useWishlistStore';
import { ThemedButton } from '@/src/components/ThemedButton';
import { LoadingScreen } from '@/src/components/LoadingScreen';
import { EmptyState } from '@/src/components/EmptyState';
import { getProductById } from '@/src/services/products';
import { formatCurrency } from '@/src/utils/format';
import type { Product } from '@/src/types';

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useAppTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getSettings, getFeatures } = useTenantStore();
  const { addItem } = useCartStore();
  const { toggleItem, isInWishlist } = useWishlistStore();
  const settings = getSettings();
  const features = getFeatures();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    if (!id) return;
    setIsLoading(true);
    const data = await getProductById(id);
    setProduct(data);
    if (data?.variants?.[0]) {
      setSelectedVariant(data.variants[0].id);
    }
    setIsLoading(false);
  };

  const handleAddToCart = () => {
    if (!product) return;
    const variant = product.variants?.find((v) => v.id === selectedVariant);

    addItem({
      productId: product.id,
      name: product.name,
      price: product.price + (variant?.priceModifier || 0),
      quantity,
      imageUrl: product.images[0],
      variantId: variant?.id,
      variantName: variant ? `${variant.name}: ${variant.value}` : undefined,
    });

    Alert.alert('Added to Cart', `${product.name} has been added to your cart.`, [
      { text: 'Continue Shopping', style: 'cancel' },
      { text: 'View Cart', onPress: () => router.push('/(tabs)/cart') },
    ]);
  };

  if (isLoading) {
    return <LoadingScreen message="Loading product..." />;
  }

  if (!product) {
    return (
      <EmptyState
        icon="😕"
        title="Product Not Found"
        message="This product is no longer available."
        actionLabel="Browse Products"
        onAction={() => router.push('/(tabs)/products')}
      />
    );
  }

  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;
  const wishlisted = isInWishlist(product.id);

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: '',
          headerTransparent: true,
          headerBackTitle: 'Back',
          headerTintColor: theme.colors.text,
          headerRight: () =>
            features.enableWishlist ? (
              <TouchableOpacity
                onPress={() => toggleItem(product)}
                style={{ padding: 4 }}
              >
                <Text style={{ fontSize: 22 }}>{wishlisted ? '❤️' : '🤍'}</Text>
              </TouchableOpacity>
            ) : null,
        }}
      />
      <ScrollView
        style={{ flex: 1, backgroundColor: theme.colors.background }}
        showsVerticalScrollIndicator={false}
      >
        {/* Image Gallery */}
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
            setActiveImage(index);
          }}
        >
          {product.images.map((uri, index) => (
            <Image
              key={index}
              source={{ uri }}
              style={{ width: SCREEN_WIDTH, height: SCREEN_WIDTH * 1.1 }}
              contentFit="cover"
              transition={200}
            />
          ))}
        </ScrollView>
        {/* Image Indicators */}
        {product.images.length > 1 && (
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              paddingVertical: theme.spacing.sm,
            }}
          >
            {product.images.map((_, index) => (
              <View
                key={index}
                style={{
                  width: activeImage === index ? 20 : 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor:
                    activeImage === index
                      ? theme.colors.primary
                      : theme.colors.border,
                  marginHorizontal: 3,
                }}
              />
            ))}
          </View>
        )}

        {/* Product Info */}
        <View style={{ padding: theme.spacing.md }}>
          {/* Category & Rating */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                fontSize: theme.typography.caption,
                color: theme.colors.secondary,
                textTransform: 'uppercase',
                letterSpacing: 1,
                fontWeight: '600',
              }}
            >
              {product.categoryName}
            </Text>
            {features.enableReviews && (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ color: '#f59e0b', fontSize: 14 }}>★ {product.rating}</Text>
                <Text style={{ color: theme.colors.textLight, fontSize: 13, marginLeft: 4 }}>
                  ({product.reviewCount} reviews)
                </Text>
              </View>
            )}
          </View>

          {/* Name */}
          <Text
            style={{
              fontSize: theme.typography.heading2,
              fontWeight: '700',
              color: theme.colors.text,
              marginTop: theme.spacing.sm,
            }}
          >
            {product.name}
          </Text>

          {/* Price */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'baseline',
              marginTop: theme.spacing.sm,
            }}
          >
            <Text
              style={{
                fontSize: 28,
                fontWeight: '700',
                color: theme.colors.primary,
              }}
            >
              {formatCurrency(product.price, settings.currencySymbol)}
            </Text>
            {product.compareAtPrice && (
              <>
                <Text
                  style={{
                    fontSize: theme.typography.body,
                    color: theme.colors.textLight,
                    textDecorationLine: 'line-through',
                    marginLeft: 12,
                  }}
                >
                  {formatCurrency(product.compareAtPrice, settings.currencySymbol)}
                </Text>
                <View
                  style={{
                    backgroundColor: theme.colors.error,
                    borderRadius: theme.borderRadius.sm,
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    marginLeft: 8,
                  }}
                >
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>
                    -{discount}%
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Stock Status */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: theme.spacing.sm }}>
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: product.inStock ? theme.colors.success : theme.colors.error,
                marginRight: 6,
              }}
            />
            <Text
              style={{
                fontSize: theme.typography.bodySmall,
                color: product.inStock ? theme.colors.success : theme.colors.error,
                fontWeight: '500',
              }}
            >
              {product.inStock
                ? product.stockCount <= 5
                  ? `Only ${product.stockCount} left in stock`
                  : 'In Stock'
                : 'Out of Stock'}
            </Text>
          </View>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <View style={{ marginTop: theme.spacing.lg }}>
              <Text
                style={{
                  fontSize: theme.typography.bodySmall,
                  fontWeight: '600',
                  color: theme.colors.text,
                  marginBottom: theme.spacing.sm,
                }}
              >
                {product.variants[0].name}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {product.variants.map((variant) => (
                  <TouchableOpacity
                    key={variant.id}
                    onPress={() => variant.inStock && setSelectedVariant(variant.id)}
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 10,
                      borderRadius: theme.borderRadius.md,
                      borderWidth: 1.5,
                      borderColor:
                        selectedVariant === variant.id
                          ? theme.colors.primary
                          : theme.colors.border,
                      backgroundColor:
                        selectedVariant === variant.id
                          ? `${theme.colors.primary}10`
                          : 'transparent',
                      opacity: variant.inStock ? 1 : 0.4,
                    }}
                  >
                    <Text
                      style={{
                        color:
                          selectedVariant === variant.id
                            ? theme.colors.primary
                            : theme.colors.text,
                        fontWeight: selectedVariant === variant.id ? '600' : '400',
                        fontSize: theme.typography.bodySmall,
                      }}
                    >
                      {variant.value}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Quantity */}
          <View style={{ marginTop: theme.spacing.lg }}>
            <Text
              style={{
                fontSize: theme.typography.bodySmall,
                fontWeight: '600',
                color: theme.colors.text,
                marginBottom: theme.spacing.sm,
              }}
            >
              Quantity
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                borderWidth: 1,
                borderColor: theme.colors.border,
                borderRadius: theme.borderRadius.md,
                alignSelf: 'flex-start',
              }}
            >
              <TouchableOpacity
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                style={{ paddingHorizontal: 16, paddingVertical: 10 }}
              >
                <Text style={{ fontSize: 18, color: theme.colors.text, fontWeight: '600' }}>−</Text>
              </TouchableOpacity>
              <Text
                style={{
                  paddingHorizontal: 20,
                  fontSize: theme.typography.body,
                  fontWeight: '600',
                  color: theme.colors.text,
                }}
              >
                {quantity}
              </Text>
              <TouchableOpacity
                onPress={() => setQuantity(quantity + 1)}
                style={{ paddingHorizontal: 16, paddingVertical: 10 }}
              >
                <Text style={{ fontSize: 18, color: theme.colors.text, fontWeight: '600' }}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Description */}
          <View style={{ marginTop: theme.spacing.xl }}>
            <Text
              style={{
                fontSize: theme.typography.heading3,
                fontWeight: '600',
                color: theme.colors.text,
                marginBottom: theme.spacing.sm,
              }}
            >
              Description
            </Text>
            <Text
              style={{
                fontSize: theme.typography.body,
                color: theme.colors.textSecondary,
                lineHeight: 24,
              }}
            >
              {product.description}
            </Text>
          </View>

          {/* Tags */}
          {product.tags.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: theme.spacing.lg }}>
              {product.tags.map((tag) => (
                <View
                  key={tag}
                  style={{
                    backgroundColor: theme.colors.surfaceVariant,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: theme.borderRadius.full,
                  }}
                >
                  <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>{tag}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Spacer for bottom bar */}
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Bottom Add to Cart Bar */}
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
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
          ...theme.shadows.medium,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>Total</Text>
          <Text style={{ fontSize: 20, fontWeight: '700', color: theme.colors.primary }}>
            {formatCurrency(product.price * quantity, settings.currencySymbol)}
          </Text>
        </View>
        <View style={{ flex: 1.5 }}>
          <ThemedButton
            title={product.inStock ? 'Add to Cart' : 'Out of Stock'}
            onPress={handleAddToCart}
            disabled={!product.inStock}
            fullWidth
          />
        </View>
      </View>
    </>
  );
}
