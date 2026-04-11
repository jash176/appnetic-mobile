import React, { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import { ProductCard } from '@/src/components/ProductCard';
import { LoadingScreen } from '@/src/components/LoadingScreen';
import { EmptyState } from '@/src/components/EmptyState';
import { getProductsByCategory, getCategories } from '@/src/services/products';
import type { Product, Category } from '@/src/types';

export default function CategoryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [slug]);

  const loadData = async () => {
    if (!slug) return;
    setIsLoading(true);
    const [prods, cats] = await Promise.all([
      getProductsByCategory(slug),
      getCategories(),
    ]);
    setProducts(prods);
    setCategory(cats.find((c) => c.slug === slug) || null);
    setIsLoading(false);
  };

  if (isLoading) {
    return <LoadingScreen message="Loading..." />;
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: category?.name || 'Category',
          headerBackTitle: 'Back',
          headerTintColor: theme.colors.text,
          headerStyle: { backgroundColor: theme.colors.background },
        }}
      />
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        {category && (
          <View style={{ paddingHorizontal: theme.spacing.md, paddingTop: theme.spacing.sm }}>
            <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.bodySmall }}>
              {category.description}
            </Text>
            <Text
              style={{
                color: theme.colors.textLight,
                fontSize: theme.typography.caption,
                marginTop: 4,
              }}
            >
              {products.length} products
            </Text>
          </View>
        )}

        {products.length === 0 ? (
          <EmptyState
            icon="📭"
            title="No Products"
            message="No products available in this category yet."
          />
        ) : (
          <FlatList
            data={products}
            numColumns={2}
            columnWrapperStyle={{
              justifyContent: 'space-between',
              paddingHorizontal: theme.spacing.md,
            }}
            renderItem={({ item }) => <ProductCard product={item} />}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: theme.spacing.md,
              paddingBottom: insets.bottom + theme.spacing.lg,
            }}
          />
        )}
      </View>
    </>
  );
}
