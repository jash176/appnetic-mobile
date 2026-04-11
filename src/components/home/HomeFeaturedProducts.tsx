import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import { ProductCard } from '@/src/components/ProductCard';
import { getProducts } from '@/src/services/products';
import { ProductSortField } from '@/src/types';
import type { FeaturedProductsSection, Product } from '@/src/types';

interface Props {
  section: FeaturedProductsSection;
}

export function HomeFeaturedProducts({ section }: Props) {
  const theme = useAppTheme();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getProducts({
      pageSize: section.data.limit || 10,
      sort: ProductSortField.IsFeatured,
    })
      .then((res) => setProducts(res.data))
      .catch(() => {});
  }, [section.data.limit]);

  if (products.length === 0) return null;

  return (
    <View style={{ marginTop: theme.spacing.xl }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: theme.spacing.md,
          marginBottom: theme.spacing.md,
        }}
      >
        <Text
          style={{
            fontSize: theme.typography.heading3,
            fontWeight: '700',
            color: theme.colors.text,
          }}
        >
          {section.data.title || 'Featured'}
        </Text>
        <TouchableOpacity onPress={() => router.push('/(tabs)/products')}>
          <Text
            style={{
              fontSize: theme.typography.bodySmall,
              color: theme.colors.secondary,
              fontWeight: '600',
            }}
          >
            View All
          </Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={products}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: theme.spacing.md }}
        renderItem={({ item }) => (
          <View style={{ marginRight: theme.spacing.md, width: 170 }}>
            <ProductCard product={item} />
          </View>
        )}
        keyExtractor={(item) => item.id}
      />
    </View>
  );
}
