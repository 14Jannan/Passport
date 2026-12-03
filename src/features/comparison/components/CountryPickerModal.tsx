import { Feather } from '@react-native-vector-icons/feather/static';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '../../../components/AppHeader';
import { useAppTheme } from '../../../theme/theme';
import { CountrySearchBar } from '../../countries/components/CountrySearchBar';
import type { Country } from '../../countries/types';
import { searchCountries } from '../utils/compareCountries';

type Props = {
  visible: boolean;
  title: string;
  countries: readonly Country[];
  /** Code chosen on the other side; it cannot be picked again. */
  excludeCode: string | null;
  selectedCode: string | null;
  onSelect: (country: Country) => void;
  onClose: () => void;
};

const ROW_HEIGHT = 64;

export function CountryPickerModal({
  visible,
  title,
  countries,
  excludeCode,
  selectedCode,
  onSelect,
  onClose,
}: Props) {
  const { theme, dark } = useAppTheme();
  const { colors } = theme;
  const [query, setQuery] = useState('');

  const results = useMemo(
    () => searchCountries(countries, query, excludeCode),
    [countries, query, excludeCode],
  );

  function close() {
    setQuery('');
    onClose();
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={close}
    >
      <SafeAreaView
        style={[styles.overlay, { backgroundColor: colors.overlay }]}
      >
        <Pressable
          accessibilityLabel="Close country picker"
          style={styles.backdrop}
          onPress={close}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.avoider}
        >
          <View
            accessibilityViewIsModal
            style={[
              styles.panel,
              { backgroundColor: colors.surface, borderColor: colors.border },
              theme.shadows.lg,
            ]}
          >
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <View style={styles.heading}>
              <View style={styles.headingText}>
                <AppHeader title={title} />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close country picker"
                onPress={close}
                style={styles.close}
              >
                <Feather name="x" size={22} color={colors.text} />
              </Pressable>
            </View>

            <CountrySearchBar value={query} onChange={setQuery} />

            <FlatList
              testID="compare-picker-list"
              data={results}
              keyExtractor={item => item.cca3}
              keyboardShouldPersistTaps="handled"
              initialNumToRender={12}
              windowSize={7}
              getItemLayout={(_, index) => ({
                length: ROW_HEIGHT,
                offset: ROW_HEIGHT * index,
                index,
              })}
              style={styles.list}
              ListEmptyComponent={
                <Text style={[styles.empty, { color: colors.muted }]}>
                  No countries match “{query.trim()}”.
                </Text>
              }
              renderItem={({ item }) => {
                const selected = item.cca3 === selectedCode;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Choose ${item.commonName}`}
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setQuery('');
                      onSelect(item);
                    }}
                    style={({ pressed }) => [
                      styles.row,
                      {
                        backgroundColor: selected
                          ? dark
                            ? colors.surfaceSecondary
                            : colors.softMint
                          : pressed
                          ? colors.surfaceSecondary
                          : 'transparent',
                      },
                    ]}
                  >
                    {item.flagUrl ? (
                      <Image
                        source={{ uri: item.flagUrl }}
                        accessibilityIgnoresInvertColors
                        style={[styles.flag, { borderColor: colors.border }]}
                      />
                    ) : (
                      <View
                        style={[
                          styles.flag,
                          styles.flagFallback,
                          {
                            borderColor: colors.border,
                            backgroundColor: colors.surfaceSecondary,
                          },
                        ]}
                      >
                        <Feather name="flag" size={14} color={colors.muted} />
                      </View>
                    )}
                    <View style={styles.rowCopy}>
                      <Text
                        numberOfLines={1}
                        style={[styles.rowTitle, { color: colors.text }]}
                      >
                        {item.commonName}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={[styles.rowSubtitle, { color: colors.muted }]}
                      >
                        {item.region ?? 'Region unavailable'}
                        {item.capitals[0] ? ` · ${item.capitals[0]}` : ''}
                      </Text>
                    </View>
                    {selected ? (
                      <Feather name="check" size={18} color={colors.primary} />
                    ) : null}
                  </Pressable>
                );
              }}
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill },
  avoider: { width: '100%', alignItems: 'center', maxHeight: '90%' },
  panel: {
    width: '100%',
    maxWidth: 560,
    height: '100%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
    paddingBottom: 8,
    gap: 12,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
  },
  heading: { flexDirection: 'row', alignItems: 'center' },
  headingText: { flex: 1 },
  close: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { flex: 1 },
  empty: { textAlign: 'center', padding: 24, fontSize: 15 },
  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 10,
    borderRadius: 14,
  },
  flag: {
    width: 44,
    height: 30,
    borderRadius: 6,
    borderWidth: StyleSheet.hairlineWidth,
  },
  flagFallback: { alignItems: 'center', justifyContent: 'center' },
  rowCopy: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 16, fontWeight: '600' },
  rowSubtitle: { fontSize: 13 },
});
