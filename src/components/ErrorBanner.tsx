import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useAppTheme } from '../themes/ThemeProvider';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  type?: 'error' | 'warning' | 'info';
}

export function ErrorBanner({ message, onRetry, type = 'error' }: ErrorBannerProps) {
  const theme = useAppTheme();

  const getColors = () => {
    switch (type) {
      case 'error':
        return { bg: '#fef2f2', text: theme.colors.error, border: '#fecaca' };
      case 'warning':
        return { bg: '#fffbeb', text: '#d97706', border: '#fde68a' };
      case 'info':
        return { bg: '#eff6ff', text: theme.colors.info, border: '#bfdbfe' };
    }
  };

  const colors = getColors();

  return (
    <View
      style={{
        backgroundColor: colors.bg,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.md,
        marginHorizontal: theme.spacing.md,
        marginVertical: theme.spacing.sm,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <Text style={{ color: colors.text, fontSize: theme.typography.bodySmall, flex: 1 }}>
        {message}
      </Text>
      {onRetry && (
        <TouchableOpacity
          onPress={onRetry}
          style={{
            marginLeft: theme.spacing.sm,
            paddingHorizontal: 12,
            paddingVertical: 6,
            backgroundColor: colors.text,
            borderRadius: theme.borderRadius.sm,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>Retry</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
