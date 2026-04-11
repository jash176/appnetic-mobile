import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../themes/ThemeProvider';
import type { Category } from '../types';

interface CategoryCardProps {
  category: Category;
  size?: 'small' | 'large';
}

export function CategoryCard({ category, size = 'small' }: CategoryCardProps) {
  const theme = useAppTheme();
  const router = useRouter();

  const handlePress = () => {
    router.push(`/category/${category.slug}`);
  };

  if (size === 'large') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.8}
        style={{
          borderRadius: theme.borderRadius.lg,
          overflow: 'hidden',
          height: 160,
          ...theme.shadows.medium,
        }}
      >
        <Image
          source={{ uri: category.imageUrl }}
          style={{ width: '100%', height: '100%' }}
          contentFit="cover"
          transition={200}
        />
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: theme.spacing.md,
            backgroundColor: 'rgba(0,0,0,0.4)',
          }}
        >
          <Text style={{ color: '#fff', fontSize: theme.typography.heading3, fontWeight: '700' }}>
            {category.name}
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: theme.typography.caption, marginTop: 2 }}>
            {category.productCount} products
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      style={{
        alignItems: 'center',
        marginRight: theme.spacing.md,
        width: 80,
      }}
    >
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          overflow: 'hidden',
          borderWidth: 2,
          borderColor: theme.colors.secondary,
          ...theme.shadows.small,
        }}
      >
        <Image
          source={{ uri: category.imageUrl }}
          style={{ width: '100%', height: '100%' }}
          contentFit="cover"
          transition={200}
        />
      </View>
      <Text
        style={{
          fontSize: theme.typography.caption,
          color: theme.colors.text,
          fontWeight: '500',
          marginTop: 6,
          textAlign: 'center',
        }}
        numberOfLines={1}
      >
        {category.name}
      </Text>
    </TouchableOpacity>
  );
}
