import { View, Text, TouchableOpacity, StyleSheet, Modal, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/lib/theme-context';
import { useAuth } from '@/lib/auth-context';

const BG = '#0e0f12';
const BORDER = '#2a2c33';
const MUTED = '#7a7f8e';

type NavItem = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
};

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: 'grid', route: '/stats' },
  { label: 'Workouts', icon: 'barbell', route: '/explore' },
  { label: 'Progress', icon: 'trending-up', route: '/progress' },
  { label: 'Exercises', icon: 'pulse', route: '/exercises' },
  { label: 'Achievements', icon: 'trophy', route: '/achievements' },
];

export default function SideMenu({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { accent } = useTheme();
  const { user } = useAuth();

  const handleNavigate = (route: string) => {
    onClose();
    router.push(route as any);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.drawer}>
        <View style={styles.logoRow}>
          <View style={[styles.logoIcon, { backgroundColor: accent }]}>
            <Ionicons name="flash" size={16} color={BG} />
          </View>
          <Text style={styles.logoText}>FITNESS</Text>
        </View>

        <View style={styles.navList}>
          {navItems.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.navItem}
              onPress={() => handleNavigate(item.route)}
            >
              <Ionicons name={item.icon} size={18} color={MUTED} />
              <Text style={styles.navLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.footer} onPress={() => handleNavigate('/profile')}>
          <View style={[styles.avatar, { backgroundColor: accent + '26' }]}>
            <Ionicons name="person" size={16} color={accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{user?.name ?? 'Guest'}</Text>
            <Text style={styles.userTag}>{user?.isPremium ? 'PREMIUM' : 'FREE'}</Text>
          </View>
          <TouchableOpacity onPress={() => handleNavigate('/settings')}>
            <Ionicons name="settings-outline" size={18} color={MUTED} />
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 240,
    backgroundColor: BG,
    borderRightWidth: 1,
    borderRightColor: BORDER,
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 32,
  },
  logoIcon: {
    width: 26,
    height: 26,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 2,
  },
  navList: { gap: 4 },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  navLabel: { color: '#ddd', fontSize: 14, fontWeight: '500' },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: { color: '#fff', fontSize: 13, fontWeight: '600' },
  userTag: { color: MUTED, fontSize: 10, letterSpacing: 1, marginTop: 1 },
});
