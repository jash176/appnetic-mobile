import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import { ProductCard } from '@/src/components/ProductCard';
import { getProducts } from '@/src/services/products';
import type { CollectionSection, Product } from '@/src/types';

interface Props {
  section: CollectionSection;
}

export function HomeCollectionSection({ section }: Props) {
  const theme = useAppTheme();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getProducts({ categoryId: section.data.collection_id, pageSize: 10 })
      .then((res) => setProducts(res.data))
      .catch(() => {});
  }, [section.data.collection_id]);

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
          {section.data.title || 'Collection'}
        </Text>
        <TouchableOpacity
          onPress={() =>
            router.push(`/category/${section.data.collection_id}` as any)
          }
        >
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
