import { useMemo, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import BossItem, {
  getBossDeleteXpPenalty,
  getXpForNextLevel,
  resolveBossDisplayName,
} from '../components/BossItem';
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
  onDeleteBoss,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [modalVisible, setModalVisible] = useState(false);
  const [bossToDelete, setBossToDelete] = useState(null);
  const [xpPenaltyText, setXpPenaltyText] = useState('');
  const [isPenaltyFlash, setIsPenaltyFlash] = useState(false);

  const screenShakeAnim = useRef(new Animated.Value(0)).current;
  const xpBarShakeAnim = useRef(new Animated.Value(0)).current;
  const penaltyOpacity = useRef(new Animated.Value(0)).current;
  const penaltyTranslateY = useRef(new Animated.Value(0)).current;

  const activeBosses = bosses.filter((boss) => !boss.defeated);
  const currentLevel = stats?.level || 1;
  const xpGoal = getXpForNextLevel(currentLevel);

  function triggerDeletePenaltyAnimation(penaltyAmount) {
    setXpPenaltyText(`-${penaltyAmount} XP`);
    setIsPenaltyFlash(true);

    screenShakeAnim.setValue(0);
    xpBarShakeAnim.setValue(0);
    penaltyOpacity.setValue(1);
    penaltyTranslateY.setValue(0);

    const screenShake = Animated.sequence([
      Animated.timing(screenShakeAnim, {
        toValue: -9,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(screenShakeAnim, {
        toValue: 9,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(screenShakeAnim, {
        toValue: -6,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(screenShakeAnim, {
        toValue: 6,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(screenShakeAnim, {
        toValue: 0,
        duration: 45,
        useNativeDriver: true,
      }),
    ]);

    const barShake = Animated.sequence([
      Animated.timing(xpBarShakeAnim, {
        toValue: 8,
        duration: 45,
        useNativeDriver: true,
      }),
      Animated.timing(xpBarShakeAnim, {
        toValue: -8,
        duration: 45,
        useNativeDriver: true,
      }),
      Animated.timing(xpBarShakeAnim, {
        toValue: 6,
        duration: 45,
        useNativeDriver: true,
      }),
      Animated.timing(xpBarShakeAnim, {
        toValue: -6,
        duration: 45,
        useNativeDriver: true,
      }),
      Animated.timing(xpBarShakeAnim, {
        toValue: 3,
        duration: 40,
        useNativeDriver: true,
      }),
      Animated.timing(xpBarShakeAnim, {
        toValue: 0,
        duration: 40,
        useNativeDriver: true,
      }),
    ]);

    const floatPenalty = Animated.parallel([
      Animated.timing(penaltyTranslateY, {
        toValue: -26,
        duration: 850,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(320),
        Animated.timing(penaltyOpacity, {
          toValue: 0,
          duration: 520,
          useNativeDriver: true,
        }),
      ]),
    ]);

    Animated.parallel([screenShake, barShake, floatPenalty]).start(() => {
      setIsPenaltyFlash(false);
    });
  }

  function handleConfirmDelete() {
    if (!bossToDelete) return;
    const penalty = getBossDeleteXpPenalty(
      bossToDelete.bossName || bossToDelete.difficulty
    );
    const idToRemove = bossToDelete.id;
    setBossToDelete(null);

    if (onDeleteBoss) {
      onDeleteBoss(idToRemove);
    }
    triggerDeletePenaltyAnimation(penalty);
  }

  const pendingDeletePenalty = bossToDelete
    ? getBossDeleteXpPenalty(bossToDelete.bossName || bossToDelete.difficulty)
    : 0;
  const pendingDeleteBossName = bossToDelete
    ? resolveBossDisplayName(bossToDelete.bossName, bossToDelete.difficulty)
    : '';

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ translateX: screenShakeAnim }] },
      ]}
    >
      <View
        style={[
          styles.summaryCard,
          isPenaltyFlash && styles.summaryCardPenalty,
        ]}
      >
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

          <View style={styles.xpRightCol}>
            <Text
              style={[
                styles.xpValueText,
                isPenaltyFlash && styles.xpValuePenalty,
              ]}
            >
              {stats?.xp || 0} / {xpGoal} XP
            </Text>

            {xpPenaltyText ? (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.floatingPenaltyBadge,
                  {
                    opacity: penaltyOpacity,
                    transform: [{ translateY: penaltyTranslateY }],
                  },
                ]}
              >
                <Text style={styles.floatingPenaltyText}>{xpPenaltyText}</Text>
              </Animated.View>
            ) : null}
          </View>
        </View>

        <Animated.View style={{ transform: [{ translateX: xpBarShakeAnim }] }}>
          <HealthBar
            current={stats?.xp || 0}
            max={xpGoal}
            color={isPenaltyFlash ? colors.danger : colors.primary}
            height={8}
          />
        </Animated.View>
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
          <BossItem
            boss={item}
            onPress={onSelectBoss}
            onDelete={(boss) => setBossToDelete(boss)}
          />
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

      {/* Modal de Confirmação de Exclusão com Penalidade de XP */}
      <Modal
        visible={Boolean(bossToDelete)}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setBossToDelete(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.dangerBadge}>
              <Text style={styles.dangerBadgeText}>PENALIDADE DE EXCLUSÃO</Text>
            </View>

            <Text style={styles.modalTitle}>Apagar chefão?</Text>
            <Text style={styles.modalSubtitle}>
              Ao apagar{' '}
              <Text style={styles.modalBold}>"{bossToDelete?.title}"</Text> (
              {pendingDeleteBossName}), você perderá{' '}
              <Text style={styles.dangerHighlight}>
                -{pendingDeletePenalty} XP
              </Text>
              .
            </Text>

            <View style={styles.modalActionsRow}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setBossToDelete(null)}
                style={styles.modalBtn}
              />
              <Button
                title="Apagar"
                variant="danger"
                onPress={handleConfirmDelete}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </Animated.View>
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
    summaryCardPenalty: {
      borderColor: colors.danger,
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
    xpRightCol: {
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
    xpValueText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.primary,
    },
    xpValuePenalty: {
      color: colors.danger,
    },
    floatingPenaltyBadge: {
      position: 'absolute',
      top: -6,
      right: 0,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.danger,
      borderRadius: 999,
      paddingHorizontal: 8,
      paddingVertical: 2,
    },
    floatingPenaltyText: {
      fontSize: 12,
      fontWeight: '800',
      color: colors.danger,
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
    modalOverlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: 'center',
      paddingHorizontal: 22,
    },
    modalCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 22,
      gap: 14,
    },
    dangerBadge: {
      alignSelf: 'flex-start',
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.danger,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    dangerBadgeText: {
      fontSize: 11,
      fontWeight: '800',
      color: colors.danger,
      letterSpacing: 0.8,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    modalSubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    modalBold: {
      fontWeight: '700',
      color: colors.textPrimary,
    },
    dangerHighlight: {
      fontWeight: '800',
      color: colors.danger,
    },
    modalActionsRow: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 4,
    },
    modalBtn: {
      flex: 1,
    },
  });
}
