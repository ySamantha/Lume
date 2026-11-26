import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import BossItem from '../components/BossItem';
import Button from '../components/Button';
import CreateBossModal from '../components/CreateBossModal';
import HealthBar from '../components/HealthBar';
import colors from '../theme/colors';

export default function MissionsScreen({
  bosses = [],
  stats,
  onSelectBoss,
  onAddBoss,
}) {
  const [modalVisible, setModalVisible] = useState(false);

  const activeBosses = bosses.filter((boss) => !boss.defeated);

  return (
    <View style={styles.container}>
      <View style={styles.summaryCard}>
        <View style={styles.summaryTopRow}>
          <View>
            <Text style={styles.summaryTag}>PROGRESSO DO ESTUDANTE</Text>
            <Text style={styles.levelText}>Nível {stats?.level || 1}</Text>
          </View>
          <View style={styles.focusBadge}>
            <Text style={styles.focusText}>
              {stats?.focusedMinutes || 0} min focados
            </Text>
          </View>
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

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Chefões Ativos</Text>
          <Text style={styles.sectionSubtitle}>
            {activeBosses.length}{' '}
            {activeBosses.length === 1 ? 'missão pendente' : 'missões pendentes'}
          </Text>
        </View>

        <Button
          title="+ Nova Missão"
          variant="primary"
          onPress={() => setModalVisible(true)}
          style={styles.newMissionBtn}
        />
      </View>

      <FlatList
        data={activeBosses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BossItem boss={item} onPress={onSelectBoss} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Nenhum chefão ativo</Text>
            <Text style={styles.emptySubtitle}>
              Cadastre suas entregas acadêmicas (TCC, provas, listas) para
              transformá-las em chefões e iniciar seus blocos de foco.
            </Text>
            <Button
              title="+ Cadastrar Primeiro Chefão"
              variant="primary"
              onPress={() => setModalVisible(true)}
              style={styles.emptyBtn}
            />
          </View>
        }
      />

      <CreateBossModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onCreate={(newBossData) => {
          if (onAddBoss) onAddBoss(newBossData);
        }}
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
    gap: 12,
    marginBottom: 18,
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryTag: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.8,
  },
  levelText: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 2,
  },
  focusBadge: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  focusText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  newMissionBtn: {
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  listContent: {
    paddingBottom: 24,
    gap: 12,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyBtn: {
    marginTop: 6,
  },
});
