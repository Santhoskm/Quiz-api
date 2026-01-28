import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { LogBox, Platform, View, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';

// Ignore specific warnings
LogBox.ignoreLogs([
  'Unsupported top level event type "topInsetsChange" dispatched',
]);

export default function App() {
  useEffect(() => {
    // Temporarily ignore all logs during startup
    LogBox.ignoreAllLogs();

    // Re-enable after 3 seconds
    const timer = setTimeout(() => {
      LogBox.ignoreLogs([]);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (Platform.OS === 'ios') {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
            <AppNavigator />
          </SafeAreaView>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  // For Android
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.androidContainer}>
        <AppNavigator />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  androidContainer: {
    flex: 1,
    paddingTop: 25, // Status bar padding for Android
  },
});