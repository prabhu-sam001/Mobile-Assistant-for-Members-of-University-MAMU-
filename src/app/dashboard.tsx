import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { BrandColors } from '../constants/theme';

export default function LegacyDashboardScreen() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/(tabs)');
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: BrandColors.warmBackground, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color={BrandColors.primary} />
    </View>
  );
}
