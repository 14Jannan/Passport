import { Feather } from '@react-native-vector-icons/feather/static';
import { Image, StyleSheet, Text, View } from 'react-native';
import { FadeInView } from '../../../components/FadeInView';
import { PressableScale } from '../../../components/PressableScale';
import { useAppTheme } from '../../../theme/theme';
import { DestinationImage } from '../../countries/components/DestinationImage';
import { getCountryPhotography } from '../../countries/data/photography';
import type { Country } from '../../countries/types';

type Props = {
  side: 'left' | 'right';
  country: Country | null;
  disabled?: boolean;
  onPress: () => void;
};

/** One of the two "boarding pass" cards that hold a compared country. */
export function CountrySelectorCard({
  side,
  country,
  disabled,
  onPress,
}: Props) {
  const { theme, dark } = useAppTheme();
  const { colors } = theme;
  const sideLabel = side === 'left' ? 'first' : 'second';
  const accent = side === 'left' ? colors.primary : colors.accent;

  if (!country) {
    return (
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`Choose ${sideLabel} country`}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        containerStyle={styles.flex}
        style={[
          styles.card,
          styles.emptyCard,
          {
            borderColor: accent,
            backgroundColor: dark ? colors.surface : colors.surface + 'CC',
            opacity: disabled ? 0.6 : 1,
          },
        ]}
      >
        <View style={[styles.plus, { backgroundColor: accent + '22' }]}>
          <Feather name="plus" size={24} color={accent} />
        </View>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>
          Choose country
        </Text>
        <Text style={[styles.emptyHint, { color: colors.muted }]}>
          Tap to search
        </Text>
      </PressableScale>
    );
  }

  const photo = getCountryPhotography(country.cca3);

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${country.commonName}, ${sideLabel} country. Tap to change`}
      onPress={onPress}
      containerStyle={styles.flex}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
        theme.shadows.md,
      ]}
    >
      {/* Remount on change so each newly chosen country animates in. */}
      <FadeInView key={country.cca3} offset={10}>
        <View style={styles.media}>
          <DestinationImage
            uri={photo?.thumbnailUrl ?? country.flagUrl}
            alt={photo?.title ?? country.flagAlt ?? country.commonName}
            resizeMode="cover"
            fallbackIcon="flag"
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.sideTag, { backgroundColor: accent }]}>
            <Text style={[styles.sideTagText, { color: colors.onPrimary }]}>
              {side === 'left' ? 'A' : 'B'}
            </Text>
          </View>
          {country.flagUrl ? (
            <View
              style={[
                styles.flagBadge,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Image
                source={{ uri: country.flagUrl }}
                accessibilityIgnoresInvertColors
                style={styles.flag}
              />
            </View>
          ) : null}
        </View>
        <View style={styles.body}>
          <Text numberOfLines={2} style={[styles.name, { color: colors.text }]}>
            {country.commonName}
          </Text>
          <View style={styles.metaRow}>
            <Feather name="globe" size={12} color={colors.muted} />
            <Text
              numberOfLines={1}
              style={[styles.meta, { color: colors.muted }]}
            >
              {country.region ?? 'Region unavailable'}
            </Text>
          </View>
          <View style={styles.changeRow}>
            <Feather name="refresh-cw" size={12} color={accent} />
            <Text style={[styles.change, { color: accent }]}>Change</Text>
          </View>
        </View>
      </FadeInView>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: {
    flex: 1,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    minHeight: 210,
  },
  emptyCard: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
  },
  plus: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  emptyHint: { fontSize: 13, textAlign: 'center' },
  media: { height: 110 },
  sideTag: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideTagText: { fontSize: 13, fontWeight: '800' },
  flagBadge: {
    position: 'absolute',
    bottom: -16,
    right: 12,
    padding: 3,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  flag: { width: 42, height: 28, borderRadius: 5 },
  body: { padding: 12, paddingTop: 14, gap: 4 },
  name: { fontSize: 17, fontWeight: '800', paddingRight: 44 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  meta: { fontSize: 13, flexShrink: 1 },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  change: { fontSize: 13, fontWeight: '700' },
});
