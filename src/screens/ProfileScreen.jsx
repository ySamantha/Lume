import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  BossEmblem,
  getBossXpReward,
  getXpForNextLevel,
  resolveBossDisplayName,
  resolveBossTier,
} from '../components/BossItem';
import Button from '../components/Button';
import HealthBar from '../components/HealthBar';
import HeroAvatar, { DEFAULT_HERO, HERO_OPTIONS } from '../components/HeroAvatar';
import Input from '../components/Input';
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

export default function ProfileScreen({
  bosses = [],
  stats,
  hero = DEFAULT_HERO,
  onUpdateHero,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [subTab, setSubTab] = useState('history'); // 'history' | 'achievements'
  const [editorVisible, setEditorVisible] = useState(false);
  const [draftHero, setDraftHero] = useState({ ...DEFAULT_HERO, ...hero });

  const level = stats?.level || 1;
  const xp = stats?.xp || 0;
  const xpGoal = getXpForNextLevel(level);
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

  function openHeroEditor() {
    setDraftHero({ ...DEFAULT_HERO, ...(hero || {}) });
    setEditorVisible(true);
  }

  function handleSaveHero() {
    const cleanedHero = {
      ...draftHero,
      name: (draftHero.name || '').trim() || 'Estudante',
    };
    if (onUpdateHero) {
      onUpdateHero(cleanedHero);
    }
    setEditorVisible(false);
  }

  return (
    <View style={styles.container}>
      {/* Card de Identidade, Avatar do Herói e Nível */}
      <View style={styles.profileCard}>
        <View style={styles.profileHeaderRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={openHeroEditor}
            accessibilityRole="button"
            accessibilityLabel="Personalizar avatar do herói"
            style={styles.avatarTouchable}
          >
            <HeroAvatar hero={hero} size={68} />
            <View style={styles.avatarLevelPill}>
              <Text style={styles.avatarLevelPillText}>Nv. {level}</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.identityCol}>
            <Text style={styles.titleTag}>
              {getStudentTitle(level).toUpperCase()}
            </Text>
            <Text style={styles.studentName} numberOfLines={1}>
              {hero?.name || 'Estudante'}
            </Text>
            <Text style={styles.studentSubtitle}>
              {unlockedCount} de {achievements.length} conquistas
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={openHeroEditor}
            accessibilityRole="button"
            accessibilityLabel="Abrir personalização do herói"
            style={styles.editHeroBtn}
          >
            <Text style={styles.editHeroBtnText}>Editar</Text>
          </TouchableOpacity>
        </View>

        <HealthBar
          current={xp}
          max={xpGoal}
          color={colors.primary}
          height={8}
          valueText={`${xp} / ${xpGoal} XP`}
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
                    <Text style={styles.xpBadgeText}>
                      +
                      {item.xpReward ||
                        getBossXpReward(item.bossName || item.difficulty)}{' '}
                      XP
                    </Text>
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

      {/* Modal de Caracterização do Herói */}
      <Modal
        visible={editorVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setEditorVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTag}>CARACTERIZAÇÃO</Text>
                <Text style={styles.modalTitle}>Personalizar Herói</Text>
              </View>
              <TouchableOpacity
                onPress={() => setEditorVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Fechar personalização"
                style={styles.closeBtn}
              >
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.editorScrollContent}
            >
              {/* Prévia ao vivo do Herói */}
              <View style={styles.previewStage}>
                <HeroAvatar hero={draftHero} size={116} />
              </View>

              <Input
                label="Nome do Herói"
                placeholder="Ex: Samantha, Estudante..."
                value={draftHero.name}
                onChangeText={(text) =>
                  setDraftHero((prev) => ({ ...prev, name: text }))
                }
              />

              {/* Estilo de Cabelo */}
              <View style={styles.optionGroup}>
                <Text style={styles.optionLabel}>CABELO</Text>
                <View style={styles.optionRow}>
                  {HERO_OPTIONS.hairs.map((item) => {
                    const active = draftHero.hair === item.key;
                    return (
                      <TouchableOpacity
                        key={item.key}
                        activeOpacity={0.75}
                        onPress={() =>
                          setDraftHero((prev) => ({ ...prev, hair: item.key }))
                        }
                        style={[
                          styles.optionPill,
                          active && styles.optionPillActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionPillText,
                            active && styles.optionPillTextActive,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Cor do Cabelo */}
              <View style={styles.optionGroup}>
                <Text style={styles.optionLabel}>COR DO CABELO</Text>
                <View style={styles.swatchRow}>
                  {HERO_OPTIONS.hairColors.map((item) => {
                    const active = draftHero.hairColor === item.key;
                    return (
                      <TouchableOpacity
                        key={item.key}
                        activeOpacity={0.75}
                        accessibilityLabel={`Cor do cabelo ${item.label}`}
                        onPress={() =>
                          setDraftHero((prev) => ({
                            ...prev,
                            hairColor: item.key,
                          }))
                        }
                        style={[
                          styles.swatchOuter,
                          active && styles.swatchOuterActive,
                        ]}
                      >
                        <View
                          style={[
                            styles.swatchInner,
                            { backgroundColor: item.key },
                          ]}
                        />
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Expressão */}
              <View style={styles.optionGroup}>
                <Text style={styles.optionLabel}>EXPRESSÃO</Text>
                <View style={styles.optionRow}>
                  {HERO_OPTIONS.expressions.map((item) => {
                    const active = draftHero.expression === item.key;
                    return (
                      <TouchableOpacity
                        key={item.key}
                        activeOpacity={0.75}
                        onPress={() =>
                          setDraftHero((prev) => ({
                            ...prev,
                            expression: item.key,
                          }))
                        }
                        style={[
                          styles.optionPill,
                          active && styles.optionPillActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionPillText,
                            active && styles.optionPillTextActive,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Acessório */}
              <View style={styles.optionGroup}>
                <Text style={styles.optionLabel}>ACESSÓRIO</Text>
                <View style={styles.optionRow}>
                  {HERO_OPTIONS.accessories.map((item) => {
                    const active = draftHero.accessory === item.key;
                    return (
                      <TouchableOpacity
                        key={item.key}
                        activeOpacity={0.75}
                        onPress={() =>
                          setDraftHero((prev) => ({
                            ...prev,
                            accessory: item.key,
                          }))
                        }
                        style={[
                          styles.optionPill,
                          active && styles.optionPillActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionPillText,
                            active && styles.optionPillTextActive,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Cor da Capa / Cachecol */}
              <View style={styles.optionGroup}>
                <Text style={styles.optionLabel}>COR DA CAPA</Text>
                <View style={styles.swatchRow}>
                  {HERO_OPTIONS.cloakColors.map((item) => {
                    const active = draftHero.cloakColor === item.key;
                    return (
                      <TouchableOpacity
                        key={item.key}
                        activeOpacity={0.75}
                        accessibilityLabel={`Cor da capa ${item.label}`}
                        onPress={() =>
                          setDraftHero((prev) => ({
                            ...prev,
                            cloakColor: item.key,
                          }))
                        }
                        style={[
                          styles.swatchOuter,
                          active && styles.swatchOuterActive,
                        ]}
                      >
                        <View
                          style={[
                            styles.swatchInner,
                            { backgroundColor: item.key },
                          ]}
                        />
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setEditorVisible(false)}
                style={styles.modalFooterBtn}
              />
              <Button
                title="Salvar Herói"
                variant="primary"
                onPress={handleSaveHero}
                style={styles.modalFooterBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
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
      gap: 12,
    },
    avatarTouchable: {
      position: 'relative',
    },
    avatarLevelPill: {
      position: 'absolute',
      bottom: -5,
      right: -6,
      backgroundColor: colors.primary,
      borderRadius: 999,
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderWidth: 1.5,
      borderColor: colors.surface,
    },
    avatarLevelPillText: {
      fontSize: 10,
      fontWeight: '800',
      color: colors.onPrimary,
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
    studentName: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    studentSubtitle: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    editHeroBtn: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: 11,
      paddingVertical: 7,
    },
    editHeroBtnText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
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
    /* Modal de Caracterização */
    modalOverlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: 'center',
      paddingHorizontal: 18,
      paddingVertical: 28,
    },
    modalSheet: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 18,
      maxHeight: '90%',
      gap: 14,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    modalTag: {
      fontSize: 10,
      fontWeight: '700',
      color: colors.primary,
      letterSpacing: 0.8,
    },
    modalTitle: {
      fontSize: 19,
      fontWeight: '800',
      color: colors.textPrimary,
      marginTop: 2,
    },
    closeBtn: {
      width: 34,
      height: 34,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeBtnText: {
      fontSize: 14,
      color: colors.textSecondary,
      fontWeight: '700',
    },
    editorScrollContent: {
      gap: 14,
      paddingBottom: 6,
    },
    previewStage: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 4,
    },
    optionGroup: {
      gap: 8,
    },
    optionLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.textSecondary,
      letterSpacing: 0.6,
    },
    optionRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    optionPill: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    optionPillActive: {
      borderColor: colors.primary,
      backgroundColor: colors.surface,
    },
    optionPillText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    optionPillTextActive: {
      color: colors.primary,
      fontWeight: '700',
    },
    swatchRow: {
      flexDirection: 'row',
      gap: 12,
    },
    swatchOuter: {
      width: 36,
      height: 36,
      borderRadius: 18,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatchOuterActive: {
      borderColor: colors.primary,
    },
    swatchInner: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: 'rgba(28, 29, 31, 0.25)',
    },
    modalFooter: {
      flexDirection: 'row',
      gap: 10,
      paddingTop: 4,
    },
    modalFooterBtn: {
      flex: 1,
    },
  });
}
