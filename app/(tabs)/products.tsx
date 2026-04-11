import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import { ProductCard } from '@/src/components/ProductCard';
import { SearchBar } from '@/src/components/SearchBar';
import { LoadingScreen } from '@/src/components/LoadingScreen';
import { EmptyState } from '@/src/components/EmptyState';
import { getProducts } from '@/src/services/products';
import { ProductSortField } from '@/src/types';
import type { Product } from '@/src/types';

const SORT_OPTIONS = [
  { label: 'Newest', value: ProductSortField.CreatedAt },
  { label: 'Price: Low-High', value: ProductSortField.Price },
  { label: 'Name', value: ProductSortField.Name },
  { label: 'Featured', value: ProductSortField.IsFeatured },
];

export default function ProductsScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ search?: string; categoryId?: string }>();

  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState(params.search || '');
  const [sortBy, setSortBy] = useState<ProductSortField>(ProductSortField.CreatedAt);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showSort, setShowSort] = useState(false);

  const loadProducts = useCallback(async () => {
    const res = await getProducts({
      search: searchQuery || undefined,
      categoryId: params.categoryId || undefined,
      sort: sortBy,
    });
    setProducts(res.data);
    setIsLoading(false);
  }, [searchQuery, sortBy, params.categoryId]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  };

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(true);
      loadProducts();
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  if (isLoading && products.length === 0) {
    return <LoadingScreen message="Loading products..." />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background, paddingTop: insets.top }}>
      {/* Header */}
      <View style={{ paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.sm }}>
        <Text
          style={{
            fontSize: theme.typography.heading2,
            fontWeight: '700',
            color: theme.colors.text,
            marginBottom: theme.spacing.sm,
          }}
        >
          Products
        </Text>
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} placeholder="Search products..." />

        {/* Sort */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: theme.spacing.sm,
          }}
        >
          <Text style={{ color: theme.colors.textSecondary, fontSize: theme.typography.bodySmall }}>
            {products.length} products
          </Text>
          <TouchableOpacity
            onPress={() => setShowSort(!showSort)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 12,
              paddingVertical: 6,
              backgroundColor: theme.colors.surfaceVariant,
              borderRadius: theme.borderRadius.md,
            }}
          >
            <Text style={{ color: theme.colors.text, fontSize: 13 }}>
              {SORT_OPTIONS.find((s) => s.value === sortBy)?.label || 'Sort'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sort Dropdown */}
        {showSort && (
          <View
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.md,
              marginTop: theme.spacing.xs,
              ...theme.shadows.medium,
              borderWidth: 1,
              borderColor: theme.colors.borderLight,
            }}
          >
            {SORT_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.value}
                onPress={() => {
                  setSortBy(option.value);
                  setShowSort(false);
                }}
                style={{
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: 12,
                  backgroundColor:
                    sortBy === option.value ? theme.colors.surfaceVariant : 'transparent',
                }}
              >
                <Text
                  style={{
                    color:
                      sortBy === option.value ? theme.colors.primary : theme.colors.text,
                    fontWeight: sortBy === option.value ? '600' : '400',
                    fontSize: theme.typography.bodySmall,
                  }}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Product Grid */}
      {products.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No Products Found"
          message={
            searchQuery
              ? `No products matching "${searchQuery}"`
              : 'No products available at the moment'
          }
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
          contentContainerStyle={{ paddingTop: theme.spacing.sm, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />
          }
        />
      )}
    </View>
  );
}
