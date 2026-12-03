import { Feather } from '@react-native-vector-icons/feather/static';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { AppButton } from '../../components/AppButton';
import { AppHeader } from '../../components/AppHeader';
import { FadeInView } from '../../components/FadeInView';
import { ScreenLayout } from '../../components/ScreenLayout';
import type { MainStackParams } from '../../navigation/types';
import { useAppTheme } from '../../theme/theme';
import { logoutSession } from '../auth/services/sessionActions';
import { selectTravelStatistics } from '../statistics/store/statisticsSelectors';
import { AppearanceSelector } from './components/AppearanceSelector';

type IconName = ComponentProps<typeof Feather>['name'];

export function ProfileScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParams>>();
  const dispatch = useAppDispatch();
  const session = useAppSelector(state => state.session);
  const stats = useAppSelector(selectTravelStatistics);
  const { theme, dark } = useAppTheme();
  const { colors } = theme;

  if (session.status !== 'signedIn') {
    return null;
  }

  const { firstName, lastName, username } = session.user;
  const initials = `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase();
  const fullName = `${firstName} ${lastName}`.trim() || username;
  const favouriteCount = stats.totalSaved;

  const summary: {
    label: string;
    value: number;
    icon: IconName;
    tone: string;
  }[] = [
    {
      label: 'Saved',
      value: stats.totalSaved,
      icon: 'bookmark',
      tone: colors.primary,
    },
    {
      label: 'Want to Visit',
      value: stats.statusCounts.want_to_visit,
      icon: 'star',
      tone: colors.accent,
    },
    {
      label: 'Planning',
      value: stats.statusCounts.planning,
      icon: 'map',
      tone: colors.gold,
    },
    {
      label: 'Visited',
      value: stats.statusCounts.visited,
      icon: 'check-circle',
      tone: colors.success,
    },
    {
      label: 'Journal',
      value: stats.journalCount,
      icon: 'book-open',
      tone: colors.stamp,
    },
    {
      label: 'Photos',
      value: stats.journalPhotoCount,
      icon: 'camera',
      tone: colors.stamp,
    },
  ];

  const shortcuts: {
    key: string;
    title: string;
    subtitle: string;
    icon: IconName;
    onPress: () => void;
  }[] = [
    {
      key: 'bucket',
      title: 'Bucket List',
      subtitle: 'Want to visit, planning and visited',
      icon: 'flag',
      onPress: () => navigation.navigate('BucketList'),
    },
    {
      key: 'compare',
      title: 'Compare Countries',
      subtitle: 'Put two destinations side by side',
      icon: 'columns',
      onPress: () => navigation.navigate('CompareCountries'),
    },
    {
      key: 'stats',
      title: 'Travel Statistics',
      subtitle: 'Progress, statuses and regions',
      icon: 'bar-chart-2',
      onPress: () => navigation.navigate('TravelStatistics'),
    },
    {
      key: 'journal',
      title: 'Travel Journal',
      subtitle: 'Your notes and photos',
      icon: 'book-open',
      onPress: () => navigation.navigate('Home', { screen: 'Journal' }),
    },
    {
      key: 'settings',
      title: 'Settings & Appearance',
      subtitle: 'Light, dark or system theme',
      icon: 'settings',
      onPress: () => navigation.navigate('Settings'),
    },
  ];

  return (
    <ScreenLayout safeTop>
      {/* Profile Header Card */}
      <FadeInView
        style={[
          styles.profileHero,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
          theme.shadows.md,
        ]}
      >
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={[styles.initials, { color: colors.onPrimary }]}>
            {initials || username.slice(0, 2).toUpperCase()}
          </Text>
        </View>

        <View style={styles.nameSection}>
          <AppHeader title={fullName} />
          <Text style={[styles.usernameText, { color: colors.muted }]}>
            @{username}
          </Text>
        </View>

        <View
          style={[
            styles.statPill,
            {
              backgroundColor: dark ? colors.surfaceSecondary : colors.softMint,
            },
          ]}
        >
          <Feather name="bookmark" size={16} color={colors.primary} />
          <Text style={[styles.statText, { color: colors.primary }]}>
            {favouriteCount} {favouriteCount === 1 ? 'country' : 'countries'}{' '}
            saved
          </Text>
        </View>
      </FadeInView>

      {/* Travel summary */}
      <View
        style={[
          styles.statsCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
          theme.shadows.sm,
        ]}
      >
        <View style={styles.statsHeader}>
          <Feather name="compass" size={20} color={colors.accent} />
          <Text
            accessibilityRole="header"
            style={[styles.statsTitle, { color: colors.text }]}
          >
            Travel summary
          </Text>
          <Text style={[styles.visitedText, { color: colors.success }]}>
            {stats.visitedPercent}% visited
          </Text>
        </View>
        <View style={styles.statsGrid}>
          {summary.map(stat => (
            <View
              key={stat.label}
              accessible
              accessibilityLabel={`${stat.value} ${stat.label}`}
              style={[
                styles.statTile,
                {
                  backgroundColor: dark
                    ? colors.surfaceSecondary
                    : colors.background,
                },
              ]}
            >
              <Feather name={stat.icon} size={16} color={stat.tone} />
              <Text style={[styles.statValue, { color: colors.text }]}>
                {stat.value}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.statsDesc, { color: colors.muted }]}
              >
                {stat.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Shortcuts */}
      <View
        style={[
          styles.menuCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
          theme.shadows.sm,
        ]}
      >
        {shortcuts.map((item, index) => (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={`Open ${item.title}`}
            onPress={item.onPress}
            style={({ pressed }) => [
              styles.menuItem,
              index > 0 && {
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: colors.border,
              },
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <View
              style={[
                styles.menuIcon,
                { backgroundColor: colors.primary + '22' },
              ]}
            >
              <Feather name={item.icon} size={20} color={colors.primary} />
            </View>
            <View style={styles.menuCopy}>
              <Text style={[styles.menuTitle, { color: colors.text }]}>
                {item.title}
              </Text>
              <Text style={[styles.menuSubtitle, { color: colors.muted }]}>
                {item.subtitle}
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={colors.muted} />
          </Pressable>
        ))}
      </View>

      <View style={styles.actionSection}>
        <AppButton
          label="Log out"
          variant="outline"
          onPress={() => dispatch(logoutSession())}
        />
      </View>
    </ScreenLayout>
  );
}

export function SettingsScreen() {
  const { theme } = useAppTheme();
  const { colors } = theme;

  return (
    <ScreenLayout>
      <View style={styles.settingsHeader}>
        <AppHeader title="Settings" />
        <Text style={[styles.settingsSubtitle, { color: colors.muted }]}>
          Manage your theme, display options and application preferences.
        </Text>
      </View>

      {/* Appearance Selector */}
      <View
        style={[
          styles.settingsCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
          theme.shadows.sm,
        ]}
      >
        <AppearanceSelector />
      </View>

      {/* Application Details Card */}
      <View
        style={[
          styles.settingsCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
          theme.shadows.sm,
        ]}
      >
        <Text style={[styles.cardHeading, { color: colors.text }]}>
          About Passport
        </Text>
        <Text style={[styles.aboutText, { color: colors.muted }]}>
          Passport Travel Journal · Version 1.0.0
        </Text>
        <Text style={[styles.aboutText, { color: colors.muted }]}>
          IN3210 Mobile Applications Development — Assignment 2 (234088L)
        </Text>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  profileHero: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: { fontSize: 28, fontWeight: '800' },
  nameSection: {
    alignItems: 'center',
    gap: 4,
  },
  usernameText: {
    fontSize: 15,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 4,
  },
  statText: {
    fontSize: 14,
    fontWeight: '700',
  },
  menuCard: {
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
    minHeight: 56,
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuCopy: {
    flex: 1,
    gap: 2,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  menuSubtitle: {
    fontSize: 13,
  },
  statsCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  statsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statsTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  statsDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  visitedText: { marginLeft: 'auto', fontSize: 13, fontWeight: '800' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statTile: {
    flexBasis: '30%',
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 16,
    gap: 2,
  },
  statValue: { fontSize: 22, fontWeight: '800' },
  actionSection: {
    gap: 12,
    marginTop: 4,
  },
  settingsHeader: {
    gap: 6,
    paddingBottom: 4,
  },
  settingsSubtitle: {
    fontSize: 15,
  },
  settingsCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  cardHeading: {
    fontSize: 18,
    fontWeight: '700',
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
