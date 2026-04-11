import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import { useTenantStore } from '@/src/stores/useTenantStore';
import { getHomeLayout } from '@/src/services/homeLayout';
import { AnnouncementBar } from '@/src/components/home/AnnouncementBar';
import { HeroBanner } from '@/src/components/home/HeroBanner';
import { HomeCategorySection } from '@/src/components/home/HomeCategorySection';
import { HomeFeaturedProducts } from '@/src/components/home/HomeFeaturedProducts';
import { HomeCollectionSection } from '@/src/components/home/HomeCollectionSection';
import type { HomeSection } from '@/src/types';

export default function HomeScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { getBranding, getFeatures } = useTenantStore();
  const branding = getBranding();
  const features = getFeatures();

  const [sections, setSections] = useState<HomeSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadLayout = useCallback(async () => {
    try {
      const layout = await getHomeLayout();
      setSections(layout.sections);
    } catch {
      // Keep whatever sections we already have
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLayout();
  }, [loadLayout]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLayout();
    setRefreshing(false);
  };

  const renderSection = (section: HomeSection) => {
    switch (section.type) {
      case 'announcement':
        return <AnnouncementBar key={section.id} section={section} />;
      case 'banner':
        return <HeroBanner key={section.id} section={section} />;
      case 'category':
        return <HomeCategorySection key={section.id} section={section} />;
      case 'featured_products':
        return <HomeFeaturedProducts key={section.id} section={section} />;
      case 'collection':
        return <HomeCollectionSection key={section.id} section={section} />;
      default:
        return null;
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + theme.spacing.lg }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={theme.colors.primary}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + theme.spacing.md,
          paddingHorizontal: theme.spacing.md,
          paddingBottom: theme.spacing.md,
          backgroundColor: theme.colors.primary,
        }}
      >
        <Text
          style={{
            fontSize: theme.typography.heading2,
            fontWeight: '700',
            color: theme.colors.textOnPrimary,
          }}
        >
          {branding.appName}
        </Text>
        <Text
          style={{
            fontSize: theme.typography.bodySmall,
            color: 'rgba(255,255,255,0.7)',
            marginTop: 2,
          }}
        >
          {branding.tagline}
        </Text>

        {/* Search Bar */}
        {features.enableSearch && (
          <View style={{ marginTop: theme.spacing.md }}>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/products')}
              activeOpacity={0.8}
              style={{
                backgroundColor: 'rgba(255,255,255,0.15)',
                borderRadius: theme.borderRadius.lg,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: 12,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: 'rgba(255,255,255,0.6)',
                  fontSize: theme.typography.body,
                }}
              >
                Search products...
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Dynamic Sections */}
      {loading ? (
        <View style={{ paddingVertical: theme.spacing.xxl, alignItems: 'center' }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        sections.map(renderSection)
      )}
    </ScrollView>
  );
}
