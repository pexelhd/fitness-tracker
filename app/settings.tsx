import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, ACCENT_OPTIONS } from '@/lib/theme-context';
import { WorkoutStorage } from '@/lib/storage';

export default function SettingsScreen() {
  const router = useRouter();
  const { accent, setAccent } = useTheme();
  const [haptics, setHaptics] = useState(true);
  const [notifications, setNotifications] = useState(false);

  const handleClearData = () => {
    Alert.alert(
      'Clear all workout data',
      'This will permanently delete all your logged workouts. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Everything',
          style: 'destructive',
          onPress: async () => {
            await WorkoutStorage.clear();
            Alert.alert('Done', 'All workout data has been cleared.');
          },
        },
      ]
    );
  };

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="pt-16 px-5 pb-16">
      <View className="flex-row items-center justify-between mb-1">
        <Text className="text-3xl font-bold text-white">Settings</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
      <Text className="text-sm text-muted mb-6 mt-1">Customize your experience</Text>

      <View className="bg-card border border-border rounded-2xl p-5 mb-4">
        <Text className="text-white font-bold text-base mb-1">Accent Color</Text>
        <Text className="text-muted text-xs mb-4">Choose your app's theme color</Text>
        <View className="flex-row flex-wrap gap-3">
          {ACCENT_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              onPress={() => setAccent(option.value)}
              className="items-center"
            >
              <View
                className="w-12 h-12 rounded-full items-center justify-center"
                style={{
                  backgroundColor: option.value,
                  borderWidth: accent === option.value ? 3 : 0,
                  borderColor: '#fff',
                }}
              >
                {accent === option.value && (
                  <Ionicons name="checkmark" size={20} color="#0e0f12" />
                )}
              </View>
              <Text className="text-muted text-[10px] mt-1">{option.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View className="bg-card border border-border rounded-2xl p-5 mb-4">
        <Text className="text-white font-bold text-base mb-4">Preferences</Text>

        <View className="flex-row items-center justify-between py-2">
          <View className="flex-row items-center gap-3">
            <Ionicons name="phone-portrait-outline" size={18} color="#7a7f8e" />
            <Text className="text-white text-sm">Haptic Feedback</Text>
          </View>
          <Switch
            value={haptics}
            onValueChange={setHaptics}
            trackColor={{ false: '#2a2c33', true: accent }}
            thumbColor="#fff"
          />
        </View>

        <View className="flex-row items-center justify-between py-2 mt-2">
          <View className="flex-row items-center gap-3">
            <Ionicons name="notifications-outline" size={18} color="#7a7f8e" />
            <Text className="text-white text-sm">Workout Reminders</Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: '#2a2c33', true: accent }}
            thumbColor="#fff"
          />
        </View>
      </View>

      <View className="bg-card border border-border rounded-2xl p-5 mb-4">
        <Text className="text-white font-bold text-base mb-4">Data</Text>
        <TouchableOpacity
          onPress={handleClearData}
          className="flex-row items-center gap-3 py-2"
        >
          <Ionicons name="trash-outline" size={18} color="#f87171" />
          <Text className="text-red-400 text-sm">Clear All Workout Data</Text>
        </TouchableOpacity>
      </View>

      <View className="bg-card border border-border rounded-2xl p-5">
        <Text className="text-white font-bold text-base mb-4">About</Text>
        <View className="flex-row items-center justify-between py-1.5">
          <Text className="text-muted text-sm">Version</Text>
          <Text className="text-white text-sm">1.0.0</Text>
        </View>
        <View className="flex-row items-center justify-between py-1.5">
          <Text className="text-muted text-sm">Developer</Text>
          <Text className="text-white text-sm">Peter Justine Canico</Text>
        </View>
      </View>
    </ScrollView>
  );
}
