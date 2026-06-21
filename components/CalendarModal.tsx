import { useMemo } from 'react';
import { View, Text, Modal, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/lib/theme-context';

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function buildMonthGrid(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startWeekday = firstDay.getDay();

  const cells: (number | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}

export default function CalendarModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { accent } = useTheme();
  const today = new Date();

  const monthLabel = today.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const cells = useMemo(
    () => buildMonthGrid(today.getFullYear(), today.getMonth()),
    [today.getFullYear(), today.getMonth()]
  );

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <TouchableOpacity
        className="flex-1 bg-black/60 items-center justify-center px-6"
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1} className="w-full bg-card border border-border rounded-2xl p-5">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-white text-lg font-bold">{monthLabel}</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={22} color="#7a7f8e" />
            </TouchableOpacity>
          </View>

          <View className="flex-row mb-2">
            {WEEKDAY_LABELS.map((label, i) => (
              <View key={i} className="flex-1 items-center">
                <Text className="text-[11px] text-muted font-semibold">{label}</Text>
              </View>
            ))}
          </View>

          <View className="flex-row flex-wrap">
            {cells.map((day, i) => {
              const isToday = day === today.getDate();
              return (
                <View key={i} className="items-center justify-center" style={{ width: '14.28%', height: 38 }}>
                  {day !== null && (
                    <View
                      className="w-8 h-8 items-center justify-center rounded-full"
                      style={{ backgroundColor: isToday ? accent : 'transparent' }}
                    >
                      <Text
                        className="text-sm"
                        style={{
                          color: isToday ? '#0e0f12' : '#e5e5e5',
                          fontWeight: isToday ? '700' : '400',
                        }}
                      >
                        {day}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
