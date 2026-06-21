import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const { accent } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing info', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password, remember);
    } catch {
      // error already shown via Alert in auth-context
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-bg"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerClassName="flex-1 px-6 justify-center" keyboardShouldPersistTaps="handled">
        <View className="items-center mb-10">
          <View className="w-14 h-14 rounded-2xl items-center justify-center mb-4" style={{ backgroundColor: accent }}>
            <Ionicons name="flash" size={26} color="#0e0f12" />
          </View>
          <Text className="text-white text-2xl font-bold">Welcome Back</Text>
          <Text className="text-muted text-sm mt-1">Log in to continue your progress</Text>
        </View>

        <View className="mb-4">
          <Text className="text-[11px] font-semibold text-muted mb-2 tracking-wider">EMAIL</Text>
          <TextInput
            className="border border-border rounded-xl px-4 py-3 text-base bg-card text-white"
            placeholder="you@example.com"
            placeholderTextColor="#7a7f8e"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View className="mb-2">
          <Text className="text-[11px] font-semibold text-muted mb-2 tracking-wider">PASSWORD</Text>
          <View className="flex-row items-center border border-border rounded-xl bg-card">
            <TextInput
              className="flex-1 px-4 py-3 text-base text-white"
              placeholder="••••••••"
              placeholderTextColor="#7a7f8e"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword((s) => !s)} className="px-3">
              <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={18} color="#7a7f8e" />
            </TouchableOpacity>
          </View>
        </View>

        <View className="flex-row items-center justify-between mb-6 mt-2">
          <TouchableOpacity
            className="flex-row items-center gap-2"
            onPress={() => setRemember((r) => !r)}
          >
            <View
              className="w-5 h-5 rounded-md border items-center justify-center"
              style={{
                backgroundColor: remember ? accent : 'transparent',
                borderColor: remember ? accent : '#2a2c33',
              }}
            >
              {remember && <Ionicons name="checkmark" size={14} color="#0e0f12" />}
            </View>
            <Text className="text-sm text-gray-300">Remember me</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => Alert.alert('Forgot Password', 'Password reset coming soon!')}>
            <Text className="text-sm font-medium" style={{ color: accent }}>Forgot password?</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          className="rounded-xl py-4 items-center flex-row justify-center gap-2"
          style={{ backgroundColor: accent }}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text className="text-bg text-base font-bold">
            {loading ? 'Logging in...' : 'Log In'}
          </Text>
        </TouchableOpacity>

        <View className="flex-row justify-center mt-6">
          <Text className="text-muted text-sm">Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/signup')}>
            <Text className="text-sm font-bold" style={{ color: accent }}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
