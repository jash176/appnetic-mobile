import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated } from 'react-native';
import { useAppTheme } from '@/src/themes/ThemeProvider';
import type { AnnouncementSection } from '@/src/types';

interface Props {
  section: AnnouncementSection;
}

export function AnnouncementBar({ section }: Props) {
  const theme = useAppTheme();
  const { texts } = section.data;
  const [index, setIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (texts.length <= 1) return;

    const interval = setInterval(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setIndex((prev) => (prev + 1) % texts.length);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [texts.length]);

  if (texts.length === 0) return null;

  return (
    <View
      style={{
        backgroundColor: theme.colors.primary,
        paddingVertical: theme.spacing.sm,
        paddingHorizontal: theme.spacing.md,
        alignItems: 'center',
      }}
    >
      <Animated.Text
        style={{
          color: theme.colors.textOnPrimary,
          fontSize: theme.typography.caption,
          fontWeight: '600',
          textAlign: 'center',
          opacity: fadeAnim,
        }}
        numberOfLines={1}
      >
        {texts[index]}
      </Animated.Text>
    </View>
  );
}
