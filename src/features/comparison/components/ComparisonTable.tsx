import { Feather } from '@react-native-vector-icons/feather/static';
import { useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../../theme/theme';
import type { CountryDetails } from '../../countries/types';
import { buildComparisonRows } from '../utils/compareCountries';

/**
 * Each fact gets its own card: the label spans the full width and the two
 * values sit beneath it in equal columns, so narrow phones keep ~half the
 * screen per value instead of a cramped three-column table.
 */
export function ComparisonTable({
  left,
  right,
}: {
  left: CountryDetails;
  right: CountryDetails;
}) {
  const { theme } = useAppTheme();
  const { colors } = theme;
  const rows = useMemo(() => buildComparisonRows(left, right), [left, right]);

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.legend,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <LegendSide country={left} tone={colors.primary} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <LegendSide country={right} tone={colors.accent} />
      </View>

      {rows.map(row => (
        <View
          key={row.key}
          accessible
          accessibilityLabel={`${row.label}. ${left.commonName}: ${row.left}. ${right.commonName}: ${row.right}.`}
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
            theme.shadows.sm,
          ]}
        >
          <View style={styles.labelRow}>
            <Feather name={row.icon} size={15} color={colors.gold} />
            <Text style={[styles.label, { color: colors.muted }]}>
              {row.label.toUpperCase()}
            </Text>
          </View>
          <View style={styles.values}>
            <Value
              text={row.left}
              tone={colors.primary}
              leads={row.leader === 'left'}
            />
            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />
            <Value
              text={row.right}
              tone={colors.accent}
              leads={row.leader === 'right'}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

function LegendSide({
  country,
  tone,
}: {
  country: CountryDetails;
  tone: string;
}) {
  const { theme } = useAppTheme();
  return (
    <View style={styles.legendSide}>
      <View style={[styles.dot, { backgroundColor: tone }]} />
      {country.flagUrl ? (
        <Image
          source={{ uri: country.flagUrl }}
          accessibilityIgnoresInvertColors
          style={styles.legendFlag}
        />
      ) : null}
      <Text
        numberOfLines={1}
        style={[styles.legendName, { color: theme.colors.text }]}
      >
        {country.commonName}
      </Text>
    </View>
  );
}

function Value({
  text,
  tone,
  leads,
}: {
  text: string;
  tone: string;
  leads: boolean;
}) {
  const { theme } = useAppTheme();
  const { colors } = theme;
  const unavailable = text === 'Unavailable';
  return (
    <View style={styles.value}>
      <View style={[styles.valueBar, { backgroundColor: tone }]} />
      <Text
        style={[
          styles.valueText,
          {
            color: unavailable ? colors.muted : colors.text,
            fontStyle: unavailable ? 'italic' : 'normal',
          },
        ]}
      >
        {text}
      </Text>
      {leads ? (
        <View style={[styles.leadPill, { backgroundColor: tone + '22' }]}>
          <Feather name="arrow-up" size={11} color={tone} />
          <Text style={[styles.leadText, { color: tone }]}>Higher</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 10,
  },
  legendSide: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendFlag: { width: 24, height: 16, borderRadius: 3 },
  legendName: { flexShrink: 1, fontSize: 14, fontWeight: '700' },
  card: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    gap: 10,
  },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  label: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  values: { flexDirection: 'row', gap: 12 },
  divider: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
  value: { flex: 1, gap: 6 },
  valueBar: { width: 18, height: 3, borderRadius: 2 },
  valueText: { fontSize: 15, fontWeight: '600', lineHeight: 21 },
  leadPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 3,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  leadText: { fontSize: 11, fontWeight: '800' },
});
