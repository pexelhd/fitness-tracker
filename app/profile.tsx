import { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTheme } from '@/lib/theme-context';
import { useAuth } from '@/lib/auth-context';
import { WorkoutStorage } from '@/lib/storage';
import { WorkoutEntry } from '@/types/workout';

export default function ProfileScreen() {
  const router = useRouter();
  const { accent } = useTheme();
  const { user, logout } = useAuth();
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      WorkoutStorage.getAll().then(setWorkouts);
    }, [])
  );

  const memberSince = 'June 2026';

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="pt-16 px-5 pb-16">
      <View className="flex-row items-center justify-between mb-6">
        <Text className="text-3xl font-bold text-white">Profile</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <View className="items-center mb-6">
        <View
          className="w-20 h-20 rounded-full items-center justify-center mb-3"
          style={{ backgroundColor: accent + '20' }}
        >
          <Ionicons name="person" size={36} color={accent} />
        </View>
        <Text className="text-white text-xl font-bold">{user?.name ?? 'Peter Justine Canico'}</Text>
        <View className="flex-row items-center gap-1 mt-1">
          <View className="px-2.5 py-0.5 rounded-full" style={{ backgroundColor: accent + '20' }}>
            <Text className="text-[11px] font-bold" style={{ color: accent }}>PRO</Text>
          </View>
        </View>
      </View>

      <View className="bg-card border border-border rounded-2xl p-5 mb-4">
        <Text className="text-white font-bold text-base mb-4">Personal Information</Text>

        <View className="flex-row items-center gap-3 py-2 border-b border-border">
          <Ionicons name="mail-outline" size={18} color="#7a7f8e" />
          <View>
            <Text className="text-muted text-xs">Email</Text>
            <Text className="text-white text-sm mt-0.5">{user?.email ?? 'peterjust1998@gmail.com'}</Text>
          </View>
        </View>

        <View className="flex-row items-center gap-3 py-2 border-b border-border">
          <Ionicons name="location-outline" size={18} color="#7a7f8e" />
          <View>
            <Text className="text-muted text-xs">Location</Text>
            <Text className="text-white text-sm mt-0.5">Cagayan de Oro City, Philippines</Text>
          </View>
        </View>

        <View className="flex-row items-center gap-3 py-2">
          <Ionicons name="calendar-outline" size={18} color="#7a7f8e" />
          <View>
            <Text className="text-muted text-xs">Member Since</Text>
            <Text className="text-white text-sm mt-0.5">{memberSince}</Text>
          </View>
        </View>
      </View>

      <View className="bg-card border border-border rounded-2xl p-5 mb-4">
        <Text className="text-white font-bold text-base mb-4">Activity Summary</Text>
        <View className="flex-row justify-between">
          <View className="items-center flex-1">
            <Text className="text-2xl font-bold text-white">{workouts.length}</Text>
            <Text className="text-muted text-[11px] mt-1">Workouts</Text>
          </View>
          <View className="items-center flex-1">
            <Text className="text-2xl font-bold text-white">
              {new Set(workouts.map((w) => w.group)).size}
            </Text>
            <Text className="text-muted text-[11px] mt-1">Groups Trained</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        onPress={() => Alert.alert('Upgrade to Premium', 'Premium features are coming soon!')}
        className="rounded-2xl p-5 mb-4 overflow-hidden"
        style={{ backgroundColor: accent + '15', borderWidth: 1, borderColor: accent + '40' }}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <View className="flex-row items-center gap-2 mb-1">
              <Ionicons name="sparkles" size={16} color={accent} />
              <Text className="font-bold text-sm" style={{ color: accent }}>UPGRADE TO PREMIUM</Text>
            </View>
            <Text className="text-white text-base font-semibold">
              Unlock advanced analytics, custom workout plans, and more
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={accent} />
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => router.push('/settings')}
        className="flex-row items-center gap-3 bg-card border border-border rounded-2xl p-4 mb-3"
      >
        <Ionicons name="settings-outline" size={18} color="#7a7f8e" />
        <Text className="text-white text-sm flex-1">Go to Settings</Text>
        <Ionicons name="chevron-forward" size={16} color="#7a7f8e" />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() =>
          Alert.alert('Log Out', 'Are you sure you want to log out?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Log Out', style: 'destructive', onPress: logout },
          ])
        }
        className="flex-row items-center gap-3 bg-card border border-border rounded-2xl p-4"
      >
        <Ionicons name="log-out-outline" size={18} color="#f87171" />
        <Text className="text-red-400 text-sm flex-1">Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
