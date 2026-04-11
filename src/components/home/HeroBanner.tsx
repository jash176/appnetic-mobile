import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  FlatList,
  ViewToken,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import type { BannerSection, BannerSlide } from '@/src/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  section: BannerSection;
}

export function HeroBanner({ section }: Props) {
  const theme = useAppTheme();
  const router = useRouter();
  const { slides } = section.data;
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList<BannerSlide>>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setActiveIndex(viewableItems[0].index);
      }
    }
  ).current;

  useEffect(() => {
    if (slides.length <= 1) return;

    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % slides.length;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 5000);

    return () => clearInterval(timerRef.current);
  }, [slides.length]);

  if (slides.length === 0) return null;

  const handleSlidePress = (slide: BannerSlide) => {
    if (slide.action_url) {
      router.push(slide.action_url as any);
    }
  };

  const renderSlide = ({ item }: { item: BannerSlide }) => (
    <TouchableOpacity
      activeOpacity={item.action_url ? 0.9 : 1}
      onPress={() => handleSlidePress(item)}
      style={{ width: SCREEN_WIDTH }}
    >
      <Image
        source={{ uri: item.image.url }}
        style={{ width: SCREEN_WIDTH, height: SCREEN_WIDTH * 0.5 }}
        contentFit="cover"
        placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
        transition={300}
        accessibilityLabel={item.image.alt}
      />
      {(item.title || item.cta_text) && (
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
            backgroundColor: 'rgba(0,0,0,0.35)',
          }}
        >
          {item.title && (
            <Text
              style={{
                color: '#fff',
                fontSize: theme.typography.heading2,
                fontWeight: '700',
              }}
              numberOfLines={2}
            >
              {item.title}
            </Text>
          )}
          {item.cta_text && (
            <View
              style={{
                alignSelf: 'flex-start',
                marginTop: theme.spacing.sm,
                backgroundColor: theme.colors.primary,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.xs + 2,
                borderRadius: theme.borderRadius.md,
              }}
            >
              <Text
                style={{
                  color: theme.colors.textOnPrimary,
                  fontSize: theme.typography.bodySmall,
                  fontWeight: '700',
                }}
              >
                {item.cta_text}
              </Text>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View>
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={(_, i) => `banner-${i}`}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        onScrollBeginDrag={() => clearInterval(timerRef.current)}
        onScrollEndDrag={() => {
          if (slides.length <= 1) return;
          timerRef.current = setInterval(() => {
            setActiveIndex((prev) => {
              const next = (prev + 1) % slides.length;
              flatListRef.current?.scrollToIndex({ index: next, animated: true });
              return next;
            });
          }, 5000);
        }}
      />
      {slides.length > 1 && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            position: 'absolute',
            bottom: theme.spacing.sm,
            left: 0,
            right: 0,
          }}
        >
          {slides.map((_, i) => (
            <View
              key={i}
              style={{
                width: activeIndex === i ? 20 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: activeIndex === i ? '#fff' : 'rgba(255,255,255,0.5)',
                marginHorizontal: 3,
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
}
