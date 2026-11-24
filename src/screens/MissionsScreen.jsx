import { FlatList, StyleSheet, Text, View } from 'react-native';
import BossItem from '../components/BossItem';
import HealthBar from '../components/HealthBar';
import colors from '../theme/colors';

export default function MissionsScreen({ bosses = [], stats, onSelectBoss }) {
  const activeBosses = bosses.filter((boss) => !boss.defeated);

  return (
    <View style={styles.container}>
      <View style={styles.summaryCard}>
        <View style={styles.summaryTopRow}>
          <Text style={styles.levelText}>Nível {stats?.level || 1}</Text>
          <Text style={styles.focusText}>
            {stats?.focusedMinutes || 0} min focados
          </Text>
        </View>
        <HealthBar
          current={stats?.xp || 0}
          max={500}
          color={colors.primary}
          height={8}
          label="EXPERIÊNCIA (XP)"
          valueText={`${stats?.xp || 0} / 500 XP`}
        />
      </View>

      <FlatList
        data={activeBosses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BossItem boss={item} onPress={onSelectBoss} />
        )}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    gap: 10,
    marginBottom: 16,
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  focusText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  listContent: {
    paddingBottom: 24,
    gap: 12,
  },
});
