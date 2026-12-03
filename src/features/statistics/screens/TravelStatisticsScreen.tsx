import { Feather } from '@react-native-vector-icons/feather/static';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ComponentProps } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useAppSelector } from '../../../app/store';
import { AppHeader } from '../../../components/AppHeader';
import { EmptyState } from '../../../components/EmptyState';
import { FadeInView } from '../../../components/FadeInView';
import { PressableScale } from '../../../components/PressableScale';
import { ScreenLayout } from '../../../components/ScreenLayout';
import type { MainStackParams } from '../../../navigation/types';
import { useAppTheme } from '../../../theme/theme';
import { useGetCountriesQuery } from '../../countries/api/countriesApi';
import {
  BUCKET_STATUSES,
  bucketStatusMeta,
} from '../../favourites/types/favourite.types';
import { StatBar } from '../components/StatBar';
import { selectTravelStatistics } from '../store/statisticsSelectors';

type Props = NativeStackScreenProps<MainStackParams, 'TravelStatistics'>;
type IconName = ComponentProps<typeof Feather>['name'];

export function TravelStatisticsScreen({ navigation }: Props) {
  const { theme } = useAppTheme();
  const { colors } = theme;
  // Subscribe so region data is fetched (or served from cache) here too.
  const catalog = useGetCountriesQuery(undefined, {
    refetchOnReconnect: true,
  });
  const stats = useAppSelector(selectTravelStatistics);
  const hydrated = useAppSelector(state => state.favourites.hydrated);

  const statusColor = {
    want_to_visit: colors.accent,
    planning: colors.gold,
    visited: colors.success,
  };

  const cards: {
    key: string;
    label: string;
    value: number;
    icon: IconName;
    tone: string;
    onPress?: () => void;
  }[] = [
    {
      key: 'saved',
      label: 'Saved countries',
      value: stats.totalSaved,
      icon: 'bookmark',
      tone: colors.primary,
      onPress: () => navigation.navigate('Home', { screen: 'Saved' }),
    },
    ...BUCKET_STATUSES.map(status => ({
      key: status,
      label: bucketStatusMeta[status].label,
      value: stats.statusCounts[status],
      icon: bucketStatusMeta[status].icon as IconName,
      tone: statusColor[status],
      onPress: () => navigation.navigate('BucketList'),
    })),
    {
      key: 'journal',
      label: 'Journal entries',
      value: stats.journalCount,
      icon: 'book-open',
      tone: colors.stamp,
      onPress: () => navigation.navigate('Home', { screen: 'Journal' }),
    },
    {
      key: 'photos',
      label: 'Journal photos',
      value: stats.journalPhotoCount,
      icon: 'camera',
      tone: colors.stamp,
      onPress: () => navigation.navigate('Home', { screen: 'Journal' }),
    },
  ];

  const maxRegion = stats.regions[0]?.count ?? 0;

  return (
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
            TRAVEL STATISTICS
          </Text>
          <AppHeader title="Your travel story" />
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Live numbers from your favourites, bucket list and journal.
          </Text>
        </View>
        <View style={[styles.stamp, { borderColor: colors.stamp + '66' }]}>
          <Feather name="bar-chart-2" size={22} color={colors.stamp} />
        </View>
      </FadeInView>

      {!hydrated ? (
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel="Loading statistics"
          style={styles.inline}
        >
          <ActivityIndicator color={colors.primary} />
          <Text style={{ color: colors.muted }}>Loading your statistics…</Text>
        </View>
      ) : stats.totalSaved === 0 ? (
        <EmptyState
          icon="bar-chart-2"
          title="No travel statistics yet"
          description={
            stats.journalCount > 0
              ? 'Save countries to your favourites to see your bucket list and regional breakdown.'
              : 'Save a few countries and your bucket list, journal and regional breakdown will appear here.'
          }
          action={{
            label: 'Explore Countries',
            onPress: () => navigation.navigate('Home', { screen: 'Discover' }),
          }}
        />
      ) : (
        <>
          {/* Visited progress */}
          <FadeInView
            delay={60}
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
              theme.shadows.sm,
            ]}
          >
            <View
              accessible
              accessibilityLabel={`${stats.visitedPercent} percent of saved countries visited. ${stats.statusCounts.visited} of ${stats.totalSaved}.`}
              style={styles.progressHead}
            >
              <View style={styles.flex}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  World progress
                </Text>
                <Text style={[styles.cardHint, { color: colors.muted }]}>
                  {stats.statusCounts.visited} of {stats.totalSaved} saved{' '}
                  {stats.totalSaved === 1 ? 'country' : 'countries'} visited
                </Text>
              </View>
              <Text style={[styles.bigPercent, { color: colors.success }]}>
                {stats.visitedPercent}%
              </Text>
            </View>
            <StatBar
              testID="visited-progress"
              fraction={stats.statusCounts.visited / stats.totalSaved}
              color={colors.success}
              height={12}
            />
          </FadeInView>

          {/* Stat cards */}
          <View style={styles.grid}>
            {cards.map((card, index) => (
              <PressableScale
                key={card.key}
                accessibilityRole="button"
                accessibilityLabel={`${card.label}: ${card.value}`}
                onPress={card.onPress}
                containerStyle={styles.tileWrap}
                style={[
                  styles.tile,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                  theme.shadows.sm,
                ]}
              >
                <FadeInView delay={80 + index * 40} offset={8}>
                  <View
                    style={[
                      styles.tileIcon,
                      { backgroundColor: card.tone + '22' },
                    ]}
                  >
                    <Feather name={card.icon} size={17} color={card.tone} />
                  </View>
                  <Text style={[styles.tileValue, { color: colors.text }]}>
                    {card.value}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[styles.tileLabel, { color: colors.muted }]}
                  >
                    {card.label}
                  </Text>
                </FadeInView>
              </PressableScale>
            ))}
          </View>

          {/* Status distribution */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
              theme.shadows.sm,
            ]}
          >
            <Text
              accessibilityRole="header"
              style={[styles.cardTitle, { color: colors.text }]}
            >
              Bucket list breakdown
            </Text>
            <View
              importantForAccessibility="no-hide-descendants"
              accessibilityElementsHidden
              style={[
                styles.stack,
                { backgroundColor: colors.surfaceSecondary },
              ]}
            >
              {BUCKET_STATUSES.map(status =>
                stats.statusCounts[status] > 0 ? (
                  <View
                    key={status}
                    style={{
                      flex: stats.statusCounts[status],
                      backgroundColor: statusColor[status],
                    }}
                  />
                ) : null,
              )}
            </View>
            {BUCKET_STATUSES.map(status => (
              <View
                key={status}
                accessible
                accessibilityLabel={`${bucketStatusMeta[status].label}: ${stats.statusCounts[status]}, ${stats.statusPercent[status]} percent`}
                style={styles.legendRow}
              >
                <View
                  style={[
                    styles.legendDot,
                    { backgroundColor: statusColor[status] },
                  ]}
                />
                <Text style={[styles.legendLabel, { color: colors.text }]}>
                  {bucketStatusMeta[status].label}
                </Text>
                <Text style={[styles.legendValue, { color: colors.text }]}>
                  {stats.statusCounts[status]}
                </Text>
                <Text style={[styles.legendPercent, { color: colors.muted }]}>
                  {stats.statusPercent[status]}%
                </Text>
              </View>
            ))}
          </View>

          {/* Regions */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
              theme.shadows.sm,
            ]}
          >
            <Text
              accessibilityRole="header"
              style={[styles.cardTitle, { color: colors.text }]}
            >
              Saved countries by region
            </Text>
            {stats.regionsPending ? (
              <View style={styles.inline}>
                {catalog.isFetching ? (
                  <ActivityIndicator color={colors.primary} />
                ) : (
                  <Feather name="wifi-off" size={16} color={colors.muted} />
                )}
                <Text
                  style={[
                    styles.cardHint,
                    styles.flex,
                    { color: colors.muted },
                  ]}
                >
                  {catalog.isFetching
                    ? 'Loading region data…'
                    : 'Region data could not be loaded. Check your connection.'}
                </Text>
                {!catalog.isFetching ? (
                  <Text
                    accessibilityRole="button"
                    onPress={catalog.refetch}
                    style={[styles.retry, { color: colors.primary }]}
                  >
                    Retry
                  </Text>
                ) : null}
              </View>
            ) : (
              stats.regions.map(region => (
                <View
                  key={region.region}
                  accessible
                  accessibilityLabel={`${region.region}: ${region.count} ${
                    region.count === 1 ? 'country' : 'countries'
                  }, ${region.percent} percent`}
                  style={styles.regionRow}
                >
                  <View style={styles.regionLabels}>
                    <Text style={[styles.regionName, { color: colors.text }]}>
                      {region.region}
                    </Text>
                    <Text style={[styles.regionCount, { color: colors.muted }]}>
                      {region.count} · {region.percent}%
                    </Text>
                  </View>
                  <StatBar
                    fraction={maxRegion ? region.count / maxRegion : 0}
                    color={colors.primary}
                  />
                </View>
              ))
            )}
          </View>
        </>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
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
  inline: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  card: {
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
    gap: 12,
  },
  cardTitle: { fontSize: 17, fontWeight: '800' },
  cardHint: { fontSize: 14, lineHeight: 20 },
  progressHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bigPercent: { fontSize: 34, fontWeight: '900' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tileWrap: { flexBasis: '47%', flexGrow: 1 },
  tile: {
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    minHeight: 118,
  },
  tileIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  tileValue: { fontSize: 28, fontWeight: '900' },
  tileLabel: { fontSize: 13, fontWeight: '600' },
  stack: {
    flexDirection: 'row',
    height: 16,
    borderRadius: 8,
    overflow: 'hidden',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 28,
  },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  legendLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
  legendValue: {
    fontSize: 15,
    fontWeight: '800',
    minWidth: 24,
    textAlign: 'right',
  },
  legendPercent: { fontSize: 14, minWidth: 42, textAlign: 'right' },
  retry: { fontSize: 15, fontWeight: '800', padding: 8 },
  regionRow: { gap: 6 },
  regionLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  regionName: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
  regionCount: { fontSize: 14, fontWeight: '600' },
});
