import React from 'react';
import { View, Text } from 'react-native';
import { useAppTheme } from '../themes/ThemeProvider';
import { ThemedButton } from './ThemedButton';

interface EmptyStateProps {
  icon?: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon = '📦', title, message, actionLabel, onAction }: EmptyStateProps) {
  const theme = useAppTheme();

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.xl,
      }}
    >
      <Text style={{ fontSize: 48, marginBottom: theme.spacing.md }}>{icon}</Text>
      <Text
        style={{
          fontSize: theme.typography.heading3,
          fontWeight: '700',
          color: theme.colors.text,
          textAlign: 'center',
          marginBottom: theme.spacing.sm,
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          fontSize: theme.typography.body,
          color: theme.colors.textSecondary,
          textAlign: 'center',
          lineHeight: 22,
        }}
      >
        {message}
      </Text>
      {actionLabel && onAction && (
        <View style={{ marginTop: theme.spacing.lg }}>
          <ThemedButton title={actionLabel} onPress={onAction} />
        </View>
      )}
    </View>
  );
}
