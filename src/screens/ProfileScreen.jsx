import { useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  BossEmblem,
  resolveBossDisplayName,
  resolveBossTier,
} from '../components/BossItem';
import HealthBar from '../components/HealthBar';
import { useTheme } from '../theme/colors';

function getStudentTitle(level = 1) {
  if (level >= 4) return 'Mestre da Jornada';
  if (level === 3) return 'Domador de Gosmas';
  if (level === 2) return 'Guardião do Foco';
  return 'Aprendiz da Chama';
}

function formatFocusTime(minutes = 0) {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

function formatDefeatedDate(isoString) {
  if (!isoString) return 'Concluído recentemente';
  try {
    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const mins = String(date.getMinutes()).padStart(2, '0');
    return `Abatido em ${day}/${month} às ${hours}:${mins}`;
  } catch {
    return 'Concluído recentemente';
  }
}

export default function ProfileScreen({ bosses = [], stats }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [subTab, setSubTab] = useState('history'); // 'history' | 'achievements'

  const level = stats?.level || 1;
  const xp = stats?.xp || 0;
  const focusedMinutes = stats?.focusedMinutes || 0;
  const focusBlocks = stats?.focusBlocksCompleted || 0;

  const defeatedBosses = bosses.filter((b) => b.defeated);
  const hasDefeatedKing = defeatedBosses.some(
    (b) => resolveBossTier(b.bossName || b.difficulty) === 'hard'
  );

  const achievements = [
    {
      id: 'ach-1',
      title: 'Primeiro Golpe',
      description: 'Conclua seu primeiro bloco de foco de 25 minutos.',
      unlocked: focusBlocks >= 1 || focusedMinutes >= 25,
    },
    {
      id: 'ach-2',
      title: 'Caçador de Gosmas',
      description: 'Derrote seu primeiro chefão acadêmico na arena.',
      unlocked: defeatedBosses.length >= 1,
    },
    {
      id: 'ach-3',
      title: 'Foco Inabalável',
      description: 'Acumule pelo menos 100 minutos totais em foco.',
      unlocked: focusedMinutes >= 100,
    },
    {
      id: 'ach-4',
      title: 'Regicida Acadêmico',
      description: 'Derrote uma Gosma Rei (dificuldade Difícil — 3.000 HP).',
      unlocked: hasDefeatedKing,
    },
  ];

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <View style={styles.container}>
      {/* Card de Identidade e Nível do Estudante */}
      <View style={styles.profileCard}>
        <View style={styles.profileHeaderRow}>
          <View style={styles.avatarBadge}>
            <Text style={styles.avatarLevelNumber}>{level}</Text>
            <Text style={styles.avatarLevelLabel}>NÍVEL</Text>
          </View>

          <View style={styles.identityCol}>
            <Text style={styles.titleTag}>TÍTULO DO ESTUDANTE</Text>
            <Text style={styles.studentTitle}>{getStudentTitle(level)}</Text>
            <Text style={styles.studentSubtitle}>
              {unlockedCount} de {achievements.length} conquistas desbloqueadas
            </Text>
          </View>
        </View>

        <HealthBar
          current={xp}
          max={500}
          color={colors.primary}
          height={8}
          label="PROGRESSO PARA O PRÓXIMO NÍVEL"
          valueText={`${xp} / 500 XP`}
        />
      </View>

      {/* Métricas Consolidadas */}
      <View style={styles.metricsRow}>
        <View style={styles.metricBox}>
          <Text style={styles.metricValue}>{defeatedBosses.length}</Text>
          <Text style={styles.metricLabel}>Chefões Abatidos</Text>
        </View>

        <View style={styles.metricBox}>
          <Text style={styles.metricValue}>
            {formatFocusTime(focusedMinutes)}
          </Text>
          <Text style={styles.metricLabel}>Tempo em Foco</Text>
        </View>

        <View style={styles.metricBox}>
          <Text style={styles.metricValue}>{focusBlocks}</Text>
          <Text style={styles.metricLabel}>Blocos (25m)</Text>
        </View>
      </View>

      {/* Seletor: Histórico de Chefões Derrotados | Conquistas */}
      <View style={styles.segmentContainer}>
        <TouchableOpacity
          activeOpacity={0.75}
          accessibilityRole="tab"
          accessibilityState={{ selected: subTab === 'history' }}
          onPress={() => setSubTab('history')}
          style={[
            styles.segmentBtn,
            subTab === 'history' && styles.segmentBtnActive,
          ]}
        >
          <Text
            style={[
              styles.segmentText,
              subTab === 'history' && styles.segmentTextActive,
            ]}
          >
            Histórico ({defeatedBosses.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.75}
          accessibilityRole="tab"
          accessibilityState={{ selected: subTab === 'achievements' }}
          onPress={() => setSubTab('achievements')}
          style={[
            styles.segmentBtn,
            subTab === 'achievements' && styles.segmentBtnActive,
          ]}
        >
          <Text
            style={[
              styles.segmentText,
              subTab === 'achievements' && styles.segmentTextActive,
            ]}
          >
            Conquistas ({unlockedCount}/{achievements.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Conteúdo da Aba Selecionada */}
      {subTab === 'history' ? (
        <FlatList
          data={defeatedBosses}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const displayBossName = resolveBossDisplayName(
              item.bossName,
              item.difficulty
            );
            return (
              <View style={styles.historyCard}>
                <BossEmblem
                  type={displayBossName}
                  size={54}
                  defeated={true}
                  animated={false}
                />

                <View style={styles.historyInfoCol}>
                  <Text style={styles.historySubject}>
                    {item.subject || 'Geral'} • {displayBossName}
                  </Text>
                  <Text style={styles.historyTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={styles.historyDate}>
                    {formatDefeatedDate(item.defeatedAt)}
                  </Text>
                </View>

                <View style={styles.historyRightCol}>
                  <View style={styles.xpBadge}>
                    <Text style={styles.xpBadgeText}>+300 XP</Text>
                  </View>
                  <Text style={styles.hpDefeatedText}>
                    {item.maxHp} HP zerados
                  </Text>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyHistoryBox}>
              <Text style={styles.emptyHistoryTitle}>
                Nenhum chefão derrotado ainda
              </Text>
              <Text style={styles.emptyHistorySubtitle}>
                Quando você zerar o HP de um chefão na Arena de Batalha, ele
                sairá da tela de Missões e ficará registrado aqui no seu
                Histórico de Abates.
              </Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={achievements}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View
              style={[
                styles.achievementCard,
                item.unlocked && styles.achievementCardUnlocked,
              ]}
            >
              <View
                style={[
                  styles.achievementStatusDot,
                  item.unlocked
                    ? styles.achievementDotUnlocked
                    : styles.achievementDotLocked,
                ]}
              >
                <Text
                  style={[
                    styles.achievementCheck,
                    item.unlocked && styles.achievementCheckUnlocked,
                  ]}
                >
                  {item.unlocked ? '✓' : '•'}
                </Text>
              </View>

              <View style={styles.achievementTextCol}>
                <Text
                  style={[
                    styles.achievementTitle,
                    !item.unlocked && styles.achievementTitleLocked,
                  ]}
                >
                  {item.title}
                </Text>
                <Text style={styles.achievementDesc}>{item.description}</Text>
              </View>

              <View
                style={[
                  styles.achievementPill,
                  item.unlocked && styles.achievementPillUnlocked,
                ]}
              >
                <Text
                  style={[
                    styles.achievementPillText,
                    item.unlocked && styles.achievementPillTextUnlocked,
                  ]}
                >
                  {item.unlocked ? 'DESBLOQUEADA' : 'BLOQUEADA'}
                </Text>
              </View>
            </View>
          )}
        />
      )}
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
    profileCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 16,
      gap: 14,
      marginBottom: 12,
    },
    profileHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    avatarBadge: {
      width: 56,
      height: 56,
      borderRadius: 12,
      backgroundColor: colors.background,
      borderWidth: 1.5,
      borderColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarLevelNumber: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.primary,
      lineHeight: 22,
    },
    avatarLevelLabel: {
      fontSize: 9,
      fontWeight: '700',
      color: colors.textSecondary,
      letterSpacing: 0.6,
    },
    identityCol: {
      flex: 1,
      gap: 2,
    },
    titleTag: {
      fontSize: 10,
      fontWeight: '700',
      color: colors.primary,
      letterSpacing: 0.8,
    },
    studentTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    studentSubtitle: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    metricsRow: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 14,
    },
    metricBox: {
      flex: 1,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingVertical: 12,
      paddingHorizontal: 8,
      alignItems: 'center',
      gap: 3,
    },
    metricValue: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    metricLabel: {
      fontSize: 11,
      fontWeight: '500',
      color: colors.textSecondary,
      textAlign: 'center',
    },
    segmentContainer: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      padding: 4,
      gap: 6,
      marginBottom: 12,
    },
    segmentBtn: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 7,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segmentBtnActive: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    segmentText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    segmentTextActive: {
      color: colors.primary,
      fontWeight: '700',
    },
    listContent: {
      paddingBottom: 24,
      gap: 10,
    },
    historyCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 12,
      gap: 12,
    },
    historyInfoCol: {
      flex: 1,
      gap: 2,
    },
    historySubject: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.textSecondary,
      textTransform: 'uppercase',
    },
    historyTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    historyDate: {
      fontSize: 11,
      color: colors.textSecondary,
      marginTop: 2,
    },
    historyRightCol: {
      alignItems: 'flex-end',
      gap: 4,
    },
    xpBadge: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.success,
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    xpBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.success,
    },
    hpDefeatedText: {
      fontSize: 11,
      color: colors.textSecondary,
      fontWeight: '500',
    },
    emptyHistoryBox: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 22,
      alignItems: 'center',
      gap: 8,
      marginTop: 4,
    },
    emptyHistoryTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    emptyHistorySubtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 19,
    },
    achievementCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      gap: 12,
    },
    achievementCardUnlocked: {
      borderColor: colors.success,
    },
    achievementStatusDot: {
      width: 32,
      height: 32,
      borderRadius: 8,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    achievementDotUnlocked: {
      borderColor: colors.success,
      backgroundColor: colors.background,
    },
    achievementDotLocked: {
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    achievementCheck: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.textSecondary,
    },
    achievementCheckUnlocked: {
      color: colors.success,
    },
    achievementTextCol: {
      flex: 1,
      gap: 2,
    },
    achievementTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    achievementTitleLocked: {
      color: colors.textSecondary,
    },
    achievementDesc: {
      fontSize: 12,
      color: colors.textSecondary,
      lineHeight: 17,
    },
    achievementPill: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    achievementPillUnlocked: {
      borderColor: colors.success,
    },
    achievementPillText: {
      fontSize: 10,
      fontWeight: '700',
      color: colors.textSecondary,
    },
    achievementPillTextUnlocked: {
      color: colors.success,
    },
  });
}
