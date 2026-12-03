import { Feather } from '@react-native-vector-icons/feather/static';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { MainStackParams } from '../../../navigation/types';
import { useAppTheme } from '../../../theme/theme';
import type { Country } from '../../countries/types';

type Navigation = NativeStackNavigationProp<MainStackParams>;

/** Compact pill that opens Compare, used beside Explore's sort control. */
export function CompareButton() {
  const navigation = useNavigation<Navigation>();
  const { theme } = useAppTheme();
  const { colors } = theme;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Compare countries"
      onPress={() => navigation.navigate('CompareCountries')}
      style={({ pressed }) => [
        styles.pill,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.8 : 1,
        },
        theme.shadows.sm,
      ]}
    >
      <Feather name="columns" size={17} color={colors.primary} />
      <Text style={[styles.pillText, { color: colors.text }]}>Compare</Text>
    </Pressable>
  );
}

/** Card on Country Details that starts a comparison with this country. */
export function CompareShortcut({ country }: { country: Country }) {
  const navigation = useNavigation<Navigation>();
  const { theme, dark } = useAppTheme();
  const { colors } = theme;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Compare ${country.commonName} with another country`}
      onPress={() =>
        navigation.navigate('CompareCountries', { leftCode: country.cca3 })
      }
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: dark ? colors.surfaceSecondary : colors.softMint,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={[styles.icon, { backgroundColor: colors.surface }]}>
        <Feather name="columns" size={20} color={colors.primary} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: colors.text }]}>
          Compare {country.commonName}
        </Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          See it side by side with another destination
        </Text>
      </View>
      <Feather name="chevron-right" size={20} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  pillText: { fontSize: 15, fontWeight: '600' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    minHeight: 64,
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1, gap: 2 },
  title: { fontSize: 16, fontWeight: '700' },
  subtitle: { fontSize: 13 },
});
