import React, { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import { CategoryCard } from '@/src/components/CategoryCard';
import { getCategories } from '@/src/services/products';
import type { CategorySection, Category } from '@/src/types';

interface Props {
  section: CategorySection;
}

export function HomeCategorySection({ section }: Props) {
  const theme = useAppTheme();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  if (categories.length === 0) return null;

  return (
    <View style={{ marginTop: theme.spacing.lg }}>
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
          {section.data.title || 'Shop by Category'}
        </Text>
      </View>
      <FlatList
        data={categories}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: theme.spacing.md }}
        renderItem={({ item }) => <CategoryCard category={item} size="small" />}
        keyExtractor={(item) => item.id}
      />
    </View>
  );
}
