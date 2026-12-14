import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Shadows } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { JOBPOST_PALETTE } from './PostJobHeader';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const MONTHS_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MAX_YEAR_OFFSET = 10;

/** Formats a Date into `DD-MMM-YYYY` (e.g. `26-Sep-2026`). */
export const formatValidTillDate = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const mon = MONTHS_SHORT[date.getMonth()];
  const year = date.getFullYear();
  return `${day}-${mon}-${year}`;
};

/** Parses `DD-MMM-YYYY` back into a local Date, or returns null if invalid. */
const parseValidTillDate = (value: string): Date | null => {
  const match = /^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/.exec(value.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const monthIdx = MONTHS_SHORT.findIndex(
    (m) => m.toLowerCase() === match[2].toLowerCase(),
  );
  const year = Number(match[3]);
  if (monthIdx < 0 || !Number.isInteger(day) || !Number.isInteger(year)) return null;
  const parsed = new Date(year, monthIdx, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== monthIdx ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
};

const startOfDay = (d: Date): Date =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

interface CalendarPickerSheetProps {
  visible: boolean;
  value: string;
  onSelect: (formattedDate: string) => void;
  onClose: () => void;
}

/** Interactive Expo Go-compatible calendar modal inside BottomSheet for Valid Till Date. */
export const CalendarPickerSheet: React.FC<CalendarPickerSheetProps> = ({
  visible,
  value,
  onSelect,
  onClose,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();

  const today = useMemo(() => startOfDay(new Date()), []);
  const minYear = today.getFullYear();
  const minMonth = today.getMonth();
  const maxYear = minYear + MAX_YEAR_OFFSET;

  const selectedDate = useMemo(() => parseValidTillDate(value), [value]);

  const [view, setView] = useState<{ year: number; month: number }>(() => {
    const anchor = selectedDate && selectedDate >= today ? selectedDate : today;
    return { year: anchor.getFullYear(), month: anchor.getMonth() };
  });

  const [mode, setMode] = useState<'days' | 'months'>('days');

  // Sync viewed month/year only when the sheet transitions from closed -> open,
  // never resetting while the user is browsing months or years.
  const wasVisibleRef = useRef(false);
  useEffect(() => {
    if (visible && !wasVisibleRef.current) {
      const anchor = selectedDate && selectedDate >= today ? selectedDate : today;
      setView({ year: anchor.getFullYear(), month: anchor.getMonth() });
      setMode('days');
    }
    wasVisibleRef.current = visible;
  }, [visible, selectedDate, today]);

  const canGoPrevMonth =
    view.year > minYear || (view.year === minYear && view.month > minMonth);
  const canGoNextMonth = view.year < maxYear || (view.year === maxYear && view.month < 11);
  const canGoPrevYear = view.year > minYear;
  const canGoNextYear = view.year < maxYear;

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    Haptics.selectionAsync().catch(() => {});
    setView((prev) => {
      if (prev.month === 0) {
        return { year: prev.year - 1, month: 11 };
      }
      return { year: prev.year, month: prev.month - 1 };
    });
  };

  const handleNextMonth = () => {
    if (!canGoNextMonth) return;
    Haptics.selectionAsync().catch(() => {});
    setView((prev) => {
      if (prev.month === 11) {
        return { year: prev.year + 1, month: 0 };
      }
      return { year: prev.year, month: prev.month + 1 };
    });
  };

  const handlePrevYear = () => {
    if (!canGoPrevYear) return;
    Haptics.selectionAsync().catch(() => {});
    setView((prev) => {
      const nextYear = Math.max(minYear, prev.year - 1);
      const nextMonth = nextYear === minYear && prev.month < minMonth ? minMonth : prev.month;
      return { year: nextYear, month: nextMonth };
    });
  };

  const handleNextYear = () => {
    if (!canGoNextYear) return;
    Haptics.selectionAsync().catch(() => {});
    setView((prev) => ({
      year: Math.min(maxYear, prev.year + 1),
      month: prev.month,
    }));
  };

  // Fixed 6x7 matrix (42 cells) so BottomSheet height never jumps between months.
  const weeks = useMemo(() => {
    const firstWeekday = new Date(view.year, view.month, 1).getDay();
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
    const flat: (Date | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) flat.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      flat.push(new Date(view.year, view.month, d));
    }
    while (flat.length < 42) flat.push(null);

    const rows: (Date | null)[][] = [];
    for (let r = 0; r < 6; r++) {
      rows.push(flat.slice(r * 7, r * 7 + 7));
    }
    return rows;
  }, [view.year, view.month]);

  const pickDate = (date: Date) => {
    Haptics.selectionAsync().catch(() => {});
    onSelect(formatValidTillDate(date));
    onClose();
  };

  const quickPresets = [
    { label: '+7 Days', days: 7 },
    { label: '+14 Days', days: 14 },
    { label: '+1 Month', days: 30 },
  ];

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={styles.sheetBody}>
        <View style={styles.sheetHeaderRow}>
          <Text style={styles.sheetTitle}>Valid Till Date</Text>
          <TouchableOpacity
            onPress={onClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Close calendar">
            <Ionicons name="close" size={22} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Quick Preset Chips */}
        <View style={styles.presetsRow}>
          {quickPresets.map((preset) => {
            const presetDate = new Date(
              today.getFullYear(),
              today.getMonth(),
              today.getDate() + preset.days,
            );
            const active = selectedDate ? isSameDay(selectedDate, presetDate) : false;
            return (
              <TouchableOpacity
                key={preset.label}
                activeOpacity={0.75}
                onPress={() => pickDate(presetDate)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.presetChip, active && styles.presetChipActive]}>
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.presetText, active && styles.presetTextActive]}>
                  {preset.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Month & Year Navigation Controls */}
        <View style={styles.navBarRow}>
          {/* Month Stepper */}
          <View style={styles.stepperGroup}>
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={!canGoPrevMonth}
              onPress={handlePrevMonth}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel="Previous month"
              style={[styles.navArrowBtn, !canGoPrevMonth && styles.navBtnDisabled]}>
              <Ionicons
                name="chevron-back"
                size={18}
                color={canGoPrevMonth ? theme.text : theme.textMuted}
              />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setMode((m) => (m === 'days' ? 'months' : 'days'));
              }}
              accessibilityRole="button"
              accessibilityLabel="Switch month and year view"
              style={styles.monthPillBtn}>
              <Text style={styles.monthLabel} numberOfLines={1}>
                {MONTHS_FULL[view.month]}
              </Text>
              <Ionicons
                name={mode === 'months' ? 'chevron-up' : 'chevron-down'}
                size={14}
                color={JOBPOST_PALETTE.accent}
              />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              disabled={!canGoNextMonth}
              onPress={handleNextMonth}
              hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Next month"
              style={[styles.navArrowBtn, !canGoNextMonth && styles.navBtnDisabled]}>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={canGoNextMonth ? theme.text : theme.textMuted}
              />
            </TouchableOpacity>
          </View>

          {/* Year Stepper */}
          <View style={styles.stepperGroup}>
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={!canGoPrevYear}
              onPress={handlePrevYear}
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel="Previous year"
              style={[styles.navArrowBtn, !canGoPrevYear && styles.navBtnDisabled]}>
              <Ionicons
                name="chevron-back"
                size={16}
                color={canGoPrevYear ? theme.text : theme.textMuted}
              />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setMode((m) => (m === 'days' ? 'months' : 'days'));
              }}
              accessibilityRole="button"
              accessibilityLabel={`Year ${view.year}`}
              style={styles.yearBadgeBtn}>
              <Text style={styles.yearLabel}>{view.year}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              disabled={!canGoNextYear}
              onPress={handleNextYear}
              hitSlop={{ top: 8, bottom: 8, left: 4, right: 6 }}
              accessibilityRole="button"
              accessibilityLabel="Next year"
              style={[styles.navArrowBtn, !canGoNextYear && styles.navBtnDisabled]}>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={canGoNextYear ? theme.text : theme.textMuted}
              />
            </TouchableOpacity>
          </View>
        </View>

        {mode === 'months' ? (
          /* Quick Month & Year Grid */
          <View style={styles.monthGridWrap}>
            <View style={styles.monthsRows}>
              {[0, 1, 2].map((rowIdx) => (
                <View key={`mr-${rowIdx}`} style={styles.monthRow}>
                  {MONTHS_SHORT.slice(rowIdx * 4, rowIdx * 4 + 4).map((mon, offset) => {
                    const mIdx = rowIdx * 4 + offset;
                    const isPastMonth = view.year === minYear && mIdx < minMonth;
                    const isCurrentView = view.month === mIdx;
                    return (
                      <TouchableOpacity
                        key={mon}
                        activeOpacity={0.75}
                        disabled={isPastMonth}
                        onPress={() => {
                          Haptics.selectionAsync().catch(() => {});
                          setView((prev) => ({ ...prev, month: mIdx }));
                          setMode('days');
                        }}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isCurrentView, disabled: isPastMonth }}
                        style={[
                          styles.monthTile,
                          isCurrentView && styles.monthTileActive,
                          isPastMonth && styles.dayBtnDisabled,
                        ]}>
                        <Text
                          style={[
                            styles.monthTileText,
                            isCurrentView && styles.monthTileTextActive,
                            isPastMonth && styles.dayTextDisabled,
                          ]}>
                          {mon}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>

            <View style={styles.yearsQuickRow}>
              {[minYear, minYear + 1, minYear + 2, minYear + 3].map((yr) => {
                const active = view.year === yr;
                return (
                  <TouchableOpacity
                    key={yr}
                    activeOpacity={0.75}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setView((prev) => ({
                        year: yr,
                        month: yr === minYear && prev.month < minMonth ? minMonth : prev.month,
                      }));
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[styles.yearChip, active && styles.yearChipActive]}>
                    <Text style={[styles.yearChipText, active && styles.yearChipTextActive]}>
                      {yr}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : (
          /* Fixed 6-row x 7-col Calendar Grid */
          <View style={styles.calendarWrap}>
            <View style={styles.weekRow}>
              {WEEKDAYS.map((day) => (
                <View key={day} style={styles.weekCell}>
                  <Text maxFontSizeMultiplier={1.15} style={styles.weekText}>
                    {day}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.rowsStack}>
              {weeks.map((week, rowIdx) => (
                <View key={`wk-${rowIdx}`} style={styles.weekRow}>
                  {week.map((cellDate, colIdx) => {
                    if (!cellDate) {
                      return <View key={`empty-${rowIdx}-${colIdx}`} style={styles.dayCell} />;
                    }
                    const isPast = cellDate < today;
                    const isSelected = selectedDate ? isSameDay(cellDate, selectedDate) : false;
                    const isToday = isSameDay(cellDate, today);

                    return (
                      <View
                        key={`${cellDate.getFullYear()}-${cellDate.getMonth()}-${cellDate.getDate()}`}
                        style={styles.dayCell}>
                        <TouchableOpacity
                          activeOpacity={0.75}
                          disabled={isPast}
                          onPress={() => pickDate(cellDate)}
                          accessibilityRole="button"
                          accessibilityState={{ selected: isSelected, disabled: isPast }}
                          accessibilityLabel={formatValidTillDate(cellDate)}
                          style={[
                            styles.dayBtn,
                            isToday && !isSelected && styles.dayBtnToday,
                            isSelected && styles.dayBtnSelected,
                            isPast && styles.dayBtnDisabled,
                          ]}>
                          <Text
                            maxFontSizeMultiplier={1.15}
                            style={[
                              styles.dayText,
                              isToday && !isSelected && styles.dayTextToday,
                              isSelected && styles.dayTextSelected,
                              isPast && styles.dayTextDisabled,
                            ]}>
                            {cellDate.getDate()}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </BottomSheet>
  );
};

const createStyles = (t: AppTheme) => {
  const isDark = t.scheme === 'dark';
  return StyleSheet.create({
    sheetBody: {
      paddingBottom: 6,
      gap: 12,
    },
    sheetHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sheetTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 19,
      color: t.text,
    },
    presetsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    presetChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: t.surfaceAlt,
      borderWidth: 1,
      borderColor: t.border,
    },
    presetChipActive: {
      backgroundColor: isDark ? t.primaryTint : '#FFF1F2',
      borderColor: JOBPOST_PALETTE.accent,
    },
    presetText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.medium,
      color: t.textSecondary,
    },
    presetTextActive: {
      color: JOBPOST_PALETTE.accent,
      fontFamily: SwitzerFonts.semibold,
    },
    navBarRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    stepperGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    navArrowBtn: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: t.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
    },
    navBtnDisabled: {
      opacity: 0.38,
    },
    monthPillBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: t.surfaceAlt,
      minWidth: 108,
      justifyContent: 'center',
    },
    monthLabel: {
      fontSize: 15,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    yearBadgeBtn: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: t.surfaceAlt,
      minWidth: 56,
      alignItems: 'center',
    },
    yearLabel: {
      fontSize: 15,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    calendarWrap: {
      gap: 4,
    },
    weekRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    weekCell: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 4,
    },
    weekText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: t.textMuted,
    },
    rowsStack: {
      gap: 2,
    },
    dayCell: {
      flex: 1,
      height: 40,
      padding: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dayBtn: {
      width: '100%',
      height: '100%',
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dayBtnToday: {
      borderWidth: 1,
      borderColor: JOBPOST_PALETTE.accent,
    },
    dayBtnSelected: {
      backgroundColor: JOBPOST_PALETTE.accent,
      ...Shadows.buttonGlow,
    },
    dayBtnDisabled: {
      opacity: 0.3,
    },
    dayText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.medium,
      color: t.text,
    },
    dayTextToday: {
      color: JOBPOST_PALETTE.accent,
      fontFamily: SwitzerFonts.semibold,
    },
    dayTextSelected: {
      color: '#FFFFFF',
      fontFamily: SwitzerFonts.bold,
    },
    dayTextDisabled: {
      color: t.textMuted,
    },
    monthGridWrap: {
      minHeight: 274,
      justifyContent: 'space-between',
      paddingTop: 6,
      gap: 14,
    },
    monthsRows: {
      gap: 8,
    },
    monthRow: {
      flexDirection: 'row',
      gap: 8,
    },
    monthTile: {
      flex: 1,
      height: 46,
      borderRadius: 12,
      backgroundColor: t.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: t.border,
    },
    monthTileActive: {
      backgroundColor: JOBPOST_PALETTE.accent,
      borderColor: JOBPOST_PALETTE.accent,
      ...Shadows.buttonGlow,
    },
    monthTileText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    monthTileTextActive: {
      color: '#FFFFFF',
    },
    yearsQuickRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    yearChip: {
      flex: 1,
      height: 38,
      borderRadius: 10,
      backgroundColor: t.surfaceAlt,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    yearChipActive: {
      backgroundColor: isDark ? t.primaryTint : '#FFF1F2',
      borderColor: JOBPOST_PALETTE.accent,
    },
    yearChipText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.textSecondary,
    },
    yearChipTextActive: {
      color: JOBPOST_PALETTE.accent,
    },
  });
};
