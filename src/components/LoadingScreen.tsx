import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useAppTheme } from '../themes/ThemeProvider';

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message }: LoadingScreenProps) {
  const theme = useAppTheme();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <ActivityIndicator size="large" color={theme.colors.primary} />
      {message && (
        <Text
          style={{
            marginTop: theme.spacing.md,
            fontSize: theme.typography.body,
            color: theme.colors.textSecondary,
          }}
        >
          {message}
        </Text>
      )}
    </View>
  );
}
