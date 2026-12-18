import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/AppText';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';

export type RoleTarget = 'adtalent' | 'adbooks' | 'adguru';

const ROLES: {
  target: RoleTarget;
  title: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
  bg: string;
}[] = [
  { target: 'adtalent', title: 'Find work', subtitle: 'Browse jobs and apply with AdCoins', icon: 'briefcase-outline', color: '#2A7CB8', bg: '#DCEEFA' },
  { target: 'adbooks', title: 'List my company', subtitle: 'Get your agency into the directory', icon: 'business-outline', color: '#139A6E', bg: '#D9F2E8' },
  { target: 'adguru', title: 'Offer sessions', subtitle: 'Teach courses and trainings as a Guru', icon: 'school-outline', color: '#B58A12', bg: '#FBF0CC' },
];

interface Props {
  visible: boolean;
  onClose: () => void;
  onPick: (target: RoleTarget) => void;
}

/** "What brings you to AdStreet?" role picker shown from the Home call-to-action. */
export const RolePickerSheet: React.FC<Props> = ({ visible, onClose, onPick }) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={styles.body}>
        <Text style={styles.title}>What brings you to AdStreet?</Text>
        <Text style={styles.subtitle}>Pick one and we&apos;ll take you straight there.</Text>
        {ROLES.map((r) => (
          <HapticPressable
            key={r.target}
            haptic="light"
            scaleTo={0.98}
            borderRadius={18}
            onPress={() => onPick(r.target)}
            accessibilityRole="button"
            accessibilityLabel={`${r.title}. ${r.subtitle}`}
            style={styles.row}>
            <View style={[styles.iconWrap, { backgroundColor: r.bg }]}>
              <Ionicons name={r.icon} size={22} color={r.color} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>{r.title}</Text>
              <Text style={styles.rowSub} numberOfLines={2}>
                {r.subtitle}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
          </HapticPressable>
        ))}
      </View>
    </BottomSheet>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8, gap: 12 },
    title: { fontFamily: SuisseFonts.worksMedium, fontSize: 22, lineHeight: 28, color: t.text },
    subtitle: { fontSize: 13, color: t.textMuted, marginBottom: 4 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      padding: 14,
      borderRadius: 18,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
    },
    iconWrap: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    rowText: { flex: 1, gap: 2 },
    rowTitle: { fontFamily: SwitzerFonts.bold, fontSize: 16, color: t.text },
    rowSub: { fontSize: 12.5, color: t.textMuted },
  });
