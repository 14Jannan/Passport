import { Feather } from '@react-native-vector-icons/feather/static';
import { skipToken } from '@reduxjs/toolkit/query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { AppHeader } from '../../../components/AppHeader';
import { EmptyState } from '../../../components/EmptyState';
import { FadeInView } from '../../../components/FadeInView';
import { ScreenLayout } from '../../../components/ScreenLayout';
import type { MainStackParams } from '../../../navigation/types';
import { useAppTheme } from '../../../theme/theme';
import {
  useGetCountriesQuery,
  useGetCountryDetailsQuery,
} from '../../countries/api/countriesApi';
import type { Country } from '../../countries/types';
import { normalizeCountryCode } from '../../countries/utils/countryDetails';
import { ComparisonTable } from '../components/ComparisonTable';
import { CountryPickerModal } from '../components/CountryPickerModal';
import { CountrySelectorCard } from '../components/CountrySelectorCard';
import {
  describeRatio,
  initialSelection,
  selectSide,
  swapSelection,
  type ComparisonSelection,
} from '../utils/compareCountries';

type Props = NativeStackScreenProps<MainStackParams, 'CompareCountries'>;

/** Below this width the selector cards stack instead of sitting side by side. */
const STACK_BREAKPOINT = 340;

export function CompareCountriesScreen({ navigation, route }: Props) {
  const { theme, dark } = useAppTheme();
  const { colors } = theme;
  const { width } = useWindowDimensions();
  const stacked = width < STACK_BREAKPOINT;

  const paramLeft = normalizeCountryCode(route.params?.leftCode);
  const paramRight = normalizeCountryCode(route.params?.rightCode);
  const [selection, setSelection] = useState<ComparisonSelection>(() =>
    initialSelection(paramLeft, paramRight),
  );
  const [picking, setPicking] = useState<'left' | 'right' | null>(null);

  // Opening Compare again from another country replaces side A.
  useEffect(() => {
    if (paramLeft || paramRight) {
      setSelection(initialSelection(paramLeft, paramRight));
    }
  }, [paramLeft, paramRight]);

  const catalog = useGetCountriesQuery(undefined, {
    refetchOnReconnect: true,
  });
  const byCode = useMemo(
    () => new Map((catalog.data ?? []).map(c => [c.cca3, c])),
    [catalog.data],
  );
  const left = selection.left ? byCode.get(selection.left) ?? null : null;
  const right = selection.right ? byCode.get(selection.right) ?? null : null;

  const leftDetails = useGetCountryDetailsQuery(selection.left ?? skipToken);
  const rightDetails = useGetCountryDetailsQuery(selection.right ?? skipToken);

  const ready = !!selection.left && !!selection.right;
  const detailsLoading =
    ready &&
    ((!leftDetails.currentData && leftDetails.isFetching) ||
      (!rightDetails.currentData && rightDetails.isFetching));
  const detailsFailed =
    ready &&
    !detailsLoading &&
    ((leftDetails.isError && !leftDetails.currentData) ||
      (rightDetails.isError && !rightDetails.currentData));

  function choose(country: Country) {
    if (!picking) {
      return;
    }
    setSelection(current => selectSide(current, picking, country.cca3));
    setPicking(null);
  }

  function retryDetails() {
    if (leftDetails.isError) {
      leftDetails.refetch();
    }
    if (rightDetails.isError) {
      rightDetails.refetch();
    }
  }

  const catalogMissing = !catalog.data;
  const catalogLoading = catalogMissing && catalog.isFetching;
  const catalogFailed = catalogMissing && catalog.isError;

  const insights = useMemo(() => {
    if (!left || !right) {
      return [];
    }
    return [
      describeRatio('area', left, right),
      describeRatio('population', left, right),
    ].filter((line): line is string => !!line);
  }, [left, right]);

  return (
    <>
      <ScreenLayout>
        <FadeInView
          style={[
            styles.hero,
            { backgroundColor: colors.surface, borderColor: colors.border },
            theme.shadows.sm,
          ]}
        >
          <View style={styles.heroCopy}>
            <Text style={[styles.kicker, { color: colors.gold }]}>
              COUNTRY COMPARISON
            </Text>
            <AppHeader title="Side by side" />
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              Pick two destinations to compare their essentials.
            </Text>
          </View>
          <View style={[styles.stamp, { borderColor: colors.stamp + '66' }]}>
            <Feather name="columns" size={22} color={colors.stamp} />
          </View>
        </FadeInView>

        {catalogFailed ? (
          <EmptyState
            icon="wifi-off"
            title="Could not load countries"
            description="The country list is needed to choose destinations. Check your connection and try again."
            action={{ label: 'Retry', onPress: catalog.refetch }}
          />
        ) : (
          <>
            <View style={[styles.selectors, stacked && styles.stacked]}>
              <CountrySelectorCard
                side="left"
                country={left}
                disabled={catalogLoading}
                onPress={() => setPicking('left')}
              />
              <View style={styles.vsWrap} pointerEvents="none">
                <View
                  style={[
                    styles.vs,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.vsText, { color: colors.text }]}>
                    VS
                  </Text>
                </View>
              </View>
              <CountrySelectorCard
                side="right"
                country={right}
                disabled={catalogLoading}
                onPress={() => setPicking('right')}
              />
            </View>

            {catalogLoading ? (
              <View
                accessible
                accessibilityRole="progressbar"
                accessibilityLabel="Loading countries"
                style={styles.inline}
              >
                <ActivityIndicator color={colors.primary} />
                <Text style={{ color: colors.muted }}>Loading countries…</Text>
              </View>
            ) : null}

            <View style={styles.toolbar}>
              <ToolbarButton
                icon="repeat"
                label="Swap"
                disabled={!selection.left && !selection.right}
                onPress={() => setSelection(swapSelection)}
              />
              <ToolbarButton
                icon="rotate-ccw"
                label="Reset"
                disabled={!selection.left && !selection.right}
                onPress={() => setSelection({ left: null, right: null })}
              />
            </View>
          </>
        )}

        {catalogFailed ? null : !ready ? (
          <EmptyState
            icon="columns"
            title={
              selection.left || selection.right
                ? 'Choose one more country'
                : 'Choose two countries'
            }
            description="Compare capitals, population, area, languages, currencies and time zones at a glance."
          />
        ) : detailsLoading ? (
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityState={{ busy: true }}
            accessibilityLabel="Loading comparison"
            style={styles.loading}
          >
            {[0, 1, 2].map(index => (
              <View
                key={index}
                style={[
                  styles.skeleton,
                  {
                    backgroundColor: dark
                      ? colors.surfaceSecondary
                      : colors.softMint,
                  },
                ]}
              />
            ))}
          </View>
        ) : detailsFailed ? (
          <EmptyState
            icon="alert-circle"
            title="Could not load comparison"
            description="Country details are unavailable right now. Check your connection and try again."
            action={{ label: 'Retry', onPress: retryDetails }}
          />
        ) : leftDetails.currentData && rightDetails.currentData ? (
          <FadeInView
            key={`${selection.left}-${selection.right}`}
            style={styles.results}
          >
            {insights.length > 0 ? (
              <View
                style={[
                  styles.insights,
                  {
                    backgroundColor: dark
                      ? colors.surfaceSecondary
                      : colors.softMint,
                  },
                ]}
              >
                {insights.map(line => (
                  <View key={line} style={styles.insightRow}>
                    <Feather
                      name="trending-up"
                      size={15}
                      color={colors.primary}
                    />
                    <Text style={[styles.insight, { color: colors.text }]}>
                      {line}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            <ComparisonTable
              left={leftDetails.currentData}
              right={rightDetails.currentData}
            />

            <View style={[styles.detailLinks, stacked && styles.stacked]}>
              {[leftDetails.currentData, rightDetails.currentData].map(
                country => (
                  <Pressable
                    key={country.cca3}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${country.commonName} details`}
                    onPress={() =>
                      navigation.navigate('CountryDetails', {
                        countryCode: country.cca3,
                      })
                    }
                    style={({ pressed }) => [
                      styles.detailLink,
                      {
                        borderColor: colors.primary,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <Text
                      numberOfLines={1}
                      style={[styles.detailLinkText, { color: colors.primary }]}
                    >
                      {country.commonName}
                    </Text>
                    <Feather
                      name="arrow-up-right"
                      size={16}
                      color={colors.primary}
                    />
                  </Pressable>
                ),
              )}
            </View>
          </FadeInView>
        ) : (
          <EmptyState
            icon="search"
            title="Country not found"
            description="One of these countries has no details available. Choose another destination."
          />
        )}
      </ScreenLayout>

      <CountryPickerModal
        visible={picking !== null}
        title={picking === 'right' ? 'Second country' : 'First country'}
        countries={catalog.data ?? []}
        excludeCode={
          picking === 'left'
            ? selection.right
            : picking === 'right'
            ? selection.left
            : null
        }
        selectedCode={picking ? selection[picking] : null}
        onSelect={choose}
        onClose={() => setPicking(null)}
      />
    </>
  );
}

function ToolbarButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: 'repeat' | 'rotate-ccw';
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const { theme } = useAppTheme();
  const { colors } = theme;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} countries`}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.toolButton,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        },
      ]}
    >
      <Feather name={icon} size={17} color={colors.primary} />
      <Text style={[styles.toolText, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 20,
  },
  heroCopy: { flex: 1, gap: 4 },
  kicker: { fontSize: 12, fontWeight: '800', letterSpacing: 1.6 },
  subtitle: { fontSize: 15, lineHeight: 21 },
  stamp: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectors: { flexDirection: 'row', gap: 12 },
  stacked: { flexDirection: 'column' },
  vsWrap: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  vs: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vsText: { fontSize: 12, fontWeight: '900', letterSpacing: 0.5 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  toolbar: { flexDirection: 'row', gap: 10 },
  toolButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  toolText: { fontSize: 15, fontWeight: '700' },
  loading: { gap: 10 },
  skeleton: { height: 74, borderRadius: 18 },
  results: { gap: 14 },
  insights: { borderRadius: 18, padding: 14, gap: 8 },
  insightRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  insight: { flex: 1, fontSize: 14, fontWeight: '600', lineHeight: 20 },
  detailLinks: { flexDirection: 'row', gap: 10 },
  detailLink: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  detailLinkText: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
});
