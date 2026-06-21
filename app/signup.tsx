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

export default function SignupScreen() {
  const router = useRouter();
  const { signup } = useAuth();
  const { accent } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Missing info', 'Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password mismatch', 'Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await signup(name.trim(), email.trim(), password);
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
      <ScrollView contentContainerClassName="flex-1 px-6 justify-center py-10" keyboardShouldPersistTaps="handled">
        <View className="items-center mb-8">
          <View className="w-14 h-14 rounded-2xl items-center justify-center mb-4" style={{ backgroundColor: accent }}>
            <Ionicons name="flash" size={26} color="#0e0f12" />
          </View>
          <Text className="text-white text-2xl font-bold">Create Account</Text>
          <Text className="text-muted text-sm mt-1">Start tracking your fitness journey</Text>
        </View>

        <View className="mb-4">
          <Text className="text-[11px] font-semibold text-muted mb-2 tracking-wider">FULL NAME</Text>
          <TextInput
            className="border border-border rounded-xl px-4 py-3 text-base bg-card text-white"
            placeholder="Your name"
            placeholderTextColor="#7a7f8e"
            value={name}
            onChangeText={setName}
          />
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

        <View className="mb-4">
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

        <View className="mb-6">
          <Text className="text-[11px] font-semibold text-muted mb-2 tracking-wider">CONFIRM PASSWORD</Text>
          <TextInput
            className="border border-border rounded-xl px-4 py-3 text-base bg-card text-white"
            placeholder="••••••••"
            placeholderTextColor="#7a7f8e"
            secureTextEntry={!showPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        <TouchableOpacity
          className="rounded-xl py-4 items-center flex-row justify-center gap-2"
          style={{ backgroundColor: accent }}
          onPress={handleSignup}
          disabled={loading}
        >
          <Text className="text-bg text-base font-bold">
            {loading ? 'Creating account...' : 'Create Account'}
          </Text>
        </TouchableOpacity>

        <View className="flex-row justify-center mt-6">
          <Text className="text-muted text-sm">Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/login')}>
            <Text className="text-sm font-bold" style={{ color: accent }}>Log In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
