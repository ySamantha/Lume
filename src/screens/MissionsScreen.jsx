import { useMemo, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, View } from 'react-native';
import BossItem, { getXpForNextLevel } from '../components/BossItem';
import Button from '../components/Button';
import CreateBossModal from '../components/CreateBossModal';
import HealthBar from '../components/HealthBar';
import HeroAvatar, { DEFAULT_HERO } from '../components/HeroAvatar';
import { useTheme } from '../theme/colors';

const LOGO_LUME = require('../assets/logoLume.png');

export default function MissionsScreen({
  bosses = [],
  stats,
  hero = DEFAULT_HERO,
  onSelectBoss,
  onAddBoss,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [modalVisible, setModalVisible] = useState(false);

  const activeBosses = bosses.filter((boss) => !boss.defeated);
  const currentLevel = stats?.level || 1;
  const xpGoal = getXpForNextLevel(currentLevel);

  return (
    <View style={styles.container}>
      <View style={styles.summaryCard}>
        <View style={styles.summaryTopRow}>
          <View style={styles.summaryIdentityRow}>
            <HeroAvatar hero={hero} size={46} />
            <View>
              <Text style={styles.summaryTag}>
                {(hero?.name || 'Estudante').toUpperCase()}
              </Text>
              <Text style={styles.levelText}>Nível {currentLevel}</Text>
            </View>
          </View>
          <Text style={styles.xpValueText}>
            {stats?.xp || 0} / {xpGoal} XP
          </Text>
        </View>

        <HealthBar
          current={stats?.xp || 0}
          max={xpGoal}
          color={colors.primary}
          height={8}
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
            <View style={styles.emptyLogoFrame}>
              <Image
                source={LOGO_LUME}
                style={styles.emptyLogoImage}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.emptyTitle}>Nenhum chefão ativo</Text>
            <Text style={styles.emptySubtitle}>
              Cadastre suas entregas acadêmicas para transformá-las em chefões e
              iniciar seus blocos de foco.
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

function createStyles(colors) {
  return StyleSheet.create({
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
    summaryIdentityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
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
    xpValueText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.primary,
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
    emptyLogoFrame: {
      width: 148,
      height: 148,
      borderRadius: 16,
      backgroundColor: '#FFFFFF',
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      padding: 6,
      marginBottom: 4,
    },
    emptyLogoImage: {
      width: 136,
      height: 136,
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
}
