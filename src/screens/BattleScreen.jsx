import * as Notifications from 'expo-notifications';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import {
  BossEmblem,
  getBossXpReward,
  resolveBossDisplayName,
} from '../components/BossItem';
import Button from '../components/Button';
import HealthBar from '../components/HealthBar';
import { useTheme } from '../theme/colors';

const DEFAULT_FOCUS_SECONDS = 25 * 60; // 25:00
const DEFAULT_BREAK_SECONDS = 5 * 60; // 05:00
const DEMO_SECONDS = 5; // 00:05

export default function BattleScreen({
  boss,
  stats,
  onClose,
  onCompleteFocusBlock,
  onAbandonBattle,
}) {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [phase, setPhase] = useState('focus'); // 'focus' | 'break'
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_FOCUS_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStartedBlock, setHasStartedBlock] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [lastFeedback, setLastFeedback] = useState('');
  const [victoryInfo, setVictoryInfo] = useState(null);
  const [abandonModalVisible, setAbandonModalVisible] = useState(false);

  const breakAutoStartRef = useRef(null);
  const scheduledNotifIdRef = useRef(null);
  const endTimestampRef = useRef(null);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const damageOpacity = useRef(new Animated.Value(0)).current;
  const damageTranslateY = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!isRunning) {
      pulseAnim.setValue(1);
      return undefined;
    }

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.25,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );

    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [isRunning, pulseAnim]);

  async function cancelScheduledNotification() {
    if (Platform.OS === 'web') return;
    if (scheduledNotifIdRef.current) {
      const idToCancel = scheduledNotifIdRef.current;
      scheduledNotifIdRef.current = null;
      try {
        await Notifications.cancelScheduledNotificationAsync(idToCancel);
      } catch (error) {
        console.warn('Não foi possível cancelar notificação:', error);
      }
    }
  }

  async function schedulePhaseNotification(targetPhase, delaySeconds) {
    if (Platform.OS === 'web' || !boss) return;
    await cancelScheduledNotification();

    const safeDelay = Math.max(1, Math.round(delaySeconds));
    const bossLabel = resolveBossDisplayName(boss.bossName, boss.difficulty);
    const willDefeat = targetPhase === 'focus' && boss.hp - 250 <= 0;

    const content =
      targetPhase === 'break'
        ? {
            title: 'Lume — Descanso concluído!',
            body: `${bossLabel} acordou! Pronto para o próximo bloco em "${boss.title}"?`,
            sound: true,
          }
        : willDefeat
        ? {
            title: 'Lume — Vitória na Arena!',
            body: `Você derrotou ${bossLabel} na missão "${boss.title}"!`,
            sound: true,
          }
        : {
            title: 'Lume — Bloco de foco concluído!',
            body: `Golpe de -250 HP aplicado em ${bossLabel}! Hora dos 5 min de descanso.`,
            sound: true,
          };

    try {
      const notifId = await Notifications.scheduleNotificationAsync({
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: safeDelay,
          repeats: false,
          ...(Platform.OS === 'android' ? { channelId: 'lume-pomodoro' } : {}),
        },
      });
      scheduledNotifIdRef.current = notifId;
    } catch (error) {
      console.warn('Não foi possível agendar notificação local:', error);
    }
  }

  useEffect(() => {
    if (!isRunning) {
      endTimestampRef.current = null;
      return undefined;
    }

    if (!endTimestampRef.current) {
      endTimestampRef.current = Date.now() + secondsLeft * 1000;
    }

    const intervalId = setInterval(() => {
      if (!endTimestampRef.current) return;
      const remaining = Math.max(
        0,
        Math.ceil((endTimestampRef.current - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
    }, 500);

    return () => clearInterval(intervalId);
  }, [isRunning]);

  useEffect(() => {
    return () => {
      if (breakAutoStartRef.current) {
        clearTimeout(breakAutoStartRef.current);
      }
      cancelScheduledNotification();
    };
  }, []);

  useEffect(() => {
    if (isRunning && secondsLeft === 0) {
      setIsRunning(false);
      if (phase === 'break') {
        handleBreakFinished();
      } else {
        handleBlockFinished();
      }
    }
  }, [secondsLeft, isRunning, phase]);

  function triggerDamageAnimation() {
    shakeAnim.setValue(0);
    damageOpacity.setValue(1);
    damageTranslateY.setValue(0);

    const shakeSequence = Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: -14,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 14,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -10,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -5,
        duration: 45,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 45,
        useNativeDriver: true,
      }),
    ]);

    const floatDamage = Animated.parallel([
      Animated.timing(damageTranslateY, {
        toValue: -48,
        duration: 850,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(350),
        Animated.timing(damageOpacity, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    ]);

    Animated.parallel([shakeSequence, floatDamage]).start();
  }

  function handleBlockFinished() {
    setHasStartedBlock(false);
    endTimestampRef.current = null;
    scheduledNotifIdRef.current = null;
    if (Platform.OS !== 'web') {
      Vibration.vibrate(Platform.OS === 'android' ? [0, 250, 120, 250] : 400);
    }
    triggerDamageAnimation();

    const result = onCompleteFocusBlock ? onCompleteFocusBlock() : null;
    const defeated =
      (result && result.bossJustDefeated) || boss.hp - 250 <= 0;

    if (defeated) {
      const earnedXp =
        result?.xpEarned ||
        boss.xpReward ||
        getBossXpReward(boss.bossName || boss.difficulty);
      setLastFeedback('Golpe final! Chefão derrotado (-250 HP).');
      setTimeout(() => {
        setVictoryInfo({
          xpEarned: earnedXp,
          minutesEarned: 25,
          levelUpOccurred: result?.levelUpOccurred || false,
          nextLevel: result?.nextLevel || stats?.level || 1,
          nextXp: result?.nextXp ?? stats?.xp ?? 0,
        });
      }, 700);
    } else {
      const nextBreakSeconds = isDemoMode
        ? DEMO_SECONDS
        : DEFAULT_BREAK_SECONDS;
      setLastFeedback(
        'Golpe aplicado (-250 HP)! Hora dos 5 min de descanso.'
      );
      setPhase('break');
      setSecondsLeft(nextBreakSeconds);

      if (breakAutoStartRef.current) {
        clearTimeout(breakAutoStartRef.current);
      }
      breakAutoStartRef.current = setTimeout(() => {
        endTimestampRef.current = Date.now() + nextBreakSeconds * 1000;
        schedulePhaseNotification('break', nextBreakSeconds);
        setIsRunning(true);
      }, 900);
    }
  }

  function handleBreakFinished() {
    endTimestampRef.current = null;
    scheduledNotifIdRef.current = null;
    if (Platform.OS !== 'web') {
      Vibration.vibrate(Platform.OS === 'android' ? [0, 200, 100, 200] : 300);
    }
    setPhase('focus');
    setHasStartedBlock(false);
    setSecondsLeft(isDemoMode ? DEMO_SECONDS : DEFAULT_FOCUS_SECONDS);
    setLastFeedback(
      'Descanso concluído! A gosma acordou — pronto para o próximo bloco.'
    );
  }

  function handleSkipBreak() {
    if (breakAutoStartRef.current) {
      clearTimeout(breakAutoStartRef.current);
    }
    cancelScheduledNotification();
    endTimestampRef.current = null;
    setIsRunning(false);
    setPhase('focus');
    setHasStartedBlock(false);
    setSecondsLeft(isDemoMode ? DEMO_SECONDS : DEFAULT_FOCUS_SECONDS);
    setLastFeedback('Descanso pulado. Pronto para focar novamente!');
  }

  function handleActivateDemoMode() {
    if (breakAutoStartRef.current) {
      clearTimeout(breakAutoStartRef.current);
    }
    cancelScheduledNotification();
    endTimestampRef.current = null;
    setIsRunning(false);
    setIsDemoMode(true);
    setSecondsLeft(DEMO_SECONDS);
    setLastFeedback(
      phase === 'break'
        ? 'Modo Demo ativado no descanso (00:05). Toque em Iniciar.'
        : 'Modo Demo ativado (00:05). Toque em Iniciar.'
    );
  }

  function handleStart() {
    if (boss.defeated) return;
    if (breakAutoStartRef.current) {
      clearTimeout(breakAutoStartRef.current);
    }
    const baseSeconds =
      phase === 'break'
        ? isDemoMode
          ? DEMO_SECONDS
          : DEFAULT_BREAK_SECONDS
        : isDemoMode
        ? DEMO_SECONDS
        : DEFAULT_FOCUS_SECONDS;

    const effectiveSeconds = secondsLeft === 0 ? baseSeconds : secondsLeft;
    if (secondsLeft === 0) {
      setSecondsLeft(baseSeconds);
    }
    endTimestampRef.current = Date.now() + effectiveSeconds * 1000;
    schedulePhaseNotification(phase, effectiveSeconds);
    setLastFeedback('');
    if (phase === 'focus') {
      setHasStartedBlock(true);
    }
    setIsRunning(true);
  }

  function handlePause() {
    if (breakAutoStartRef.current) {
      clearTimeout(breakAutoStartRef.current);
    }
    cancelScheduledNotification();
    endTimestampRef.current = null;
    setIsRunning(false);
  }

  function handleAbandon() {
    if (breakAutoStartRef.current) {
      clearTimeout(breakAutoStartRef.current);
    }
    cancelScheduledNotification();
    endTimestampRef.current = null;
    if (phase === 'focus' && hasStartedBlock && !boss.defeated) {
      setIsRunning(false);
      setAbandonModalVisible(true);
      return;
    }

    setIsRunning(false);
    if (onClose) onClose();
  }

  function handleConfirmAbandon() {
    cancelScheduledNotification();
    endTimestampRef.current = null;
    setAbandonModalVisible(false);
    setHasStartedBlock(false);
    setIsRunning(false);
    if (onAbandonBattle) onAbandonBattle();
    if (onClose) onClose();
  }

  if (!boss) return null;

  const isBreak = phase === 'break';
  const currentTotalDuration = isBreak
    ? isDemoMode
      ? DEMO_SECONDS
      : DEFAULT_BREAK_SECONDS
    : isDemoMode
    ? DEMO_SECONDS
    : DEFAULT_FOCUS_SECONDS;

  const isFinalMinuteWarning =
    !isBreak && isRunning && !isDemoMode && secondsLeft > 0 && secondsLeft <= 60;

  const displayBossName = resolveBossDisplayName(
    boss.bossName,
    boss.difficulty
  );
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');
  const blocksRemaining = Math.max(0, Math.ceil(boss.hp / 250));

  return (
    <Modal visible={true} animationType="slide" onRequestClose={handleAbandon}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor={colors.background}
        />

        <View style={styles.container}>
          {/* Topo da Arena com botão discreto de Modo Demo (5s) */}
          <View style={styles.topBar}>
            <View>
              <Text
                style={[styles.arenaTag, isBreak && styles.arenaTagBreak]}
              >
                {isBreak ? 'PAUSA POMODORO' : 'ARENA DE FOCO'}
              </Text>
              <Text style={styles.subjectLabel}>
                {boss.subject || 'Geral'}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.75}
              accessibilityRole="button"
              onPress={handleActivateDemoMode}
              style={[
                styles.demoBadge,
                isDemoMode && styles.demoBadgeActive,
              ]}
            >
              <Text
                style={[
                  styles.demoBadgeText,
                  isDemoMode && styles.demoBadgeTextActive,
                ]}
              >
                Modo Demo (5s)
              </Text>
            </TouchableOpacity>
          </View>

          {/* Card do Chefão com Animação de Tremor e Dano Flutuante */}
          <Animated.View
            style={[
              styles.bossCard,
              {
                transform: [{ translateX: shakeAnim }],
              },
            ]}
          >
            <View style={styles.bossHeader}>
              <View style={styles.bossTitleCol}>
                <Text style={styles.bossTypeTag}>
                  {displayBossName.toUpperCase()} •{' '}
                  {(boss.difficultyLabel || 'Fácil').toUpperCase()}
                </Text>
                <Text style={styles.missionTitle} numberOfLines={2}>
                  {boss.title}
                </Text>
              </View>

              <View style={styles.blocksPill}>
                <Text style={styles.blocksPillText}>
                  {blocksRemaining}{' '}
                  {blocksRemaining === 1 ? 'bloco' : 'blocos'}
                </Text>
              </View>
            </View>

            <View style={styles.emblemStage}>
              <BossEmblem
                type={displayBossName}
                size={140}
                defeated={boss.defeated}
                animated={!boss.defeated}
                sleeping={isBreak}
              />

              {/* Texto Flutuante -250 HP */}
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.floatingDamageBadge,
                  {
                    opacity: damageOpacity,
                    transform: [{ translateY: damageTranslateY }],
                  },
                ]}
              >
                <Text style={styles.floatingDamageText}>-250 HP</Text>
              </Animated.View>
            </View>

            <HealthBar
              current={boss.hp}
              max={boss.maxHp}
              color={boss.defeated ? colors.success : colors.danger}
              height={12}
              label="VIDA DO CHEFÃO (HP)"
              valueText={`${boss.hp} / ${boss.maxHp} HP`}
            />
          </Animated.View>

          {/* Cronômetro Regressivo Editorial (Foco / Descanso) */}
          <View
            style={[
              styles.timerCard,
              isBreak
                ? styles.timerCardBreak
                : isRunning && styles.timerCardActive,
            ]}
          >
            {/* Selo de Status com Ponto Pulsante */}
            <View
              style={[
                styles.timerStatusPill,
                isBreak && styles.timerStatusPillBreak,
              ]}
            >
              <Animated.View
                style={[
                  styles.statusDot,
                  isBreak
                    ? styles.statusDotBreak
                    : isRunning
                    ? styles.statusDotActive
                    : hasStartedBlock
                    ? styles.statusDotPaused
                    : styles.statusDotIdle,
                  isRunning && { opacity: pulseAnim },
                ]}
              />
              <Text
                style={[
                  styles.timerStatusText,
                  isBreak
                    ? styles.timerStatusTextBreak
                    : isRunning && styles.timerStatusTextActive,
                ]}
              >
                {isBreak
                  ? isDemoMode
                    ? 'DESCANSO • 00:05'
                    : 'DESCANSO • 05:00'
                  : isRunning
                  ? isDemoMode
                    ? 'FOCANDO • MODO DEMO (5S)'
                    : 'FOCANDO • BLOCO 25 MIN'
                  : hasStartedBlock
                  ? 'PAUSADO'
                  : isDemoMode
                  ? 'MODO DEMO • 5 SEGUNDOS'
                  : 'BLOCO POMODORO • 25 MIN'}
              </Text>
            </View>

            {/* Cronômetro Limpo com Dois Pontos Pulsantes */}
            <View style={styles.clockRow}>
              <Text style={styles.clockDigits}>{minutes}</Text>

              <Animated.Text
                style={[
                  styles.clockColon,
                  isBreak && styles.clockColonBreak,
                  isRunning && { opacity: pulseAnim },
                ]}
              >
                :
              </Animated.Text>

              <Text style={styles.clockDigits}>{seconds}</Text>
            </View>

            {/* Barra de Carga do Golpe / Progresso do Descanso */}
            <View style={styles.chargeBarWrapper}>
              <HealthBar
                current={Math.max(0, currentTotalDuration - secondsLeft)}
                max={currentTotalDuration}
                color={isBreak ? colors.success : colors.primary}
                height={6}
              />
            </View>

            {/* Informações de Recompensa / Descanso */}
            {isBreak ? (
              <View style={styles.rewardTagsRow}>
                <Text style={styles.breakHintText}>
                  Respire fundo • A gosma está dormindo
                </Text>
              </View>
            ) : (
              <View style={styles.rewardTagsRow}>
                <Text style={styles.rewardTagPrimary}>-250 HP no golpe</Text>
                <Text style={styles.rewardDot}>•</Text>
                <Text style={styles.rewardTagSecondary}>+25 min de foco</Text>
              </View>
            )}

            {/* Aviso silencioso no último minuto do foco */}
            {isFinalMinuteWarning ? (
              <View style={styles.finalMinuteBanner}>
                <Text style={styles.finalMinuteText}>
                  Falta 1 min para o golpe!
                </Text>
              </View>
            ) : null}

            {lastFeedback ? (
              <View style={styles.feedbackBanner}>
                <Text
                  style={[
                    styles.feedbackText,
                    isBreak && styles.feedbackTextBreak,
                  ]}
                >
                  {lastFeedback}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Controles: Iniciar, Pausar e Pular Descanso / Abandonar */}
          <View style={styles.controlsArea}>
            <View style={styles.primaryControlsRow}>
              <Button
                title={
                  secondsLeft < currentTotalDuration &&
                  secondsLeft > 0 &&
                  !isRunning
                    ? 'Continuar'
                    : 'Iniciar'
                }
                variant="primary"
                onPress={handleStart}
                disabled={isRunning || boss.defeated}
                style={[
                  styles.controlBtn,
                  isBreak && styles.breakPrimaryBtn,
                ]}
              />

              <Button
                title="Pausar"
                variant="secondary"
                onPress={handlePause}
                disabled={!isRunning}
                style={styles.controlBtn}
              />
            </View>

            {isBreak ? (
              <View style={styles.primaryControlsRow}>
                <Button
                  title="Pular Descanso"
                  variant="secondary"
                  onPress={handleSkipBreak}
                  style={styles.controlBtn}
                />
                <Button
                  title="Voltar às Missões"
                  variant="secondary"
                  onPress={handleAbandon}
                  style={styles.controlBtn}
                />
              </View>
            ) : (
              <Button
                title="Abandonar Arena"
                variant="danger"
                onPress={handleAbandon}
              />
            )}
          </View>
        </View>

        {/* Modal de Confirmação de Fuga (Punição +250 HP) */}
        <Modal
          visible={abandonModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setAbandonModalVisible(false)}
        >
          <View style={styles.victoryOverlay}>
            <View style={styles.victoryCard}>
              <View style={styles.dangerBadge}>
                <Text style={styles.dangerBadgeText}>PENALIDADE DE FUGA</Text>
              </View>

              <Text style={styles.victoryTitle}>Fugir da batalha?</Text>
              <Text style={styles.victorySubtitle}>
                A gosma irá recuperar{' '}
                <Text style={styles.dangerHighlight}>+250 HP</Text>.
              </Text>

              <View style={styles.modalActionsRow}>
                <Button
                  title="Continuar"
                  variant="secondary"
                  onPress={() => setAbandonModalVisible(false)}
                  style={styles.controlBtn}
                />
                <Button
                  title="Fugir"
                  variant="danger"
                  onPress={handleConfirmAbandon}
                  style={styles.controlBtn}
                />
              </View>
            </View>
          </View>
        </Modal>

        {/* Modal de Vitória */}
        <Modal
          visible={Boolean(victoryInfo)}
          transparent={true}
          animationType="fade"
          onRequestClose={handleAbandon}
        >
          <View style={styles.victoryOverlay}>
            <View style={styles.victoryCard}>
              <View style={styles.victoryBadge}>
                <Text style={styles.victoryBadgeText}>CHEFÃO DERROTADO</Text>
              </View>

              <Text style={styles.victoryTitle}>Vitória na Arena!</Text>
              <Text style={styles.victorySubtitle}>
                Você concluiu a entrega{' '}
                <Text style={styles.victoryBold}>"{boss.title}"</Text> e abateu{' '}
                <Text style={styles.victoryBold}>{displayBossName}</Text>.
              </Text>

              <View style={styles.rewardsBox}>
                <View style={styles.rewardRow}>
                  <Text style={styles.rewardLabel}>Recompensa de Vitória</Text>
                  <Text style={styles.rewardValuePrimary}>
                    +{victoryInfo?.xpEarned || getBossXpReward(boss.bossName || boss.difficulty)} XP
                  </Text>
                </View>

                <View style={styles.rewardDivider} />

                <View style={styles.rewardRow}>
                  <Text style={styles.rewardLabel}>Tempo Focado no Bloco</Text>
                  <Text style={styles.rewardValue}>+25 min</Text>
                </View>

                <View style={styles.rewardDivider} />

                <View style={styles.rewardRow}>
                  <Text style={styles.rewardLabel}>Nível do Estudante</Text>
                  <Text style={styles.rewardValueSuccess}>
                    Nível {victoryInfo?.nextLevel || stats?.level || 1}{' '}
                    {victoryInfo?.levelUpOccurred ? '(SUBIU DE NÍVEL!)' : ''}
                  </Text>
                </View>
              </View>

              <Button
                title="Concluir e Voltar às Missões"
                variant="primary"
                onPress={() => {
                  setVictoryInfo(null);
                  if (onClose) onClose();
                }}
              />
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
      paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 20 : 0,
    },
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 20,
      justifyContent: 'space-between',
      gap: 12,
    },
    topBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    arenaTag: {
      fontSize: 11,
      fontWeight: '800',
      color: colors.primary,
      letterSpacing: 1.2,
    },
    arenaTagBreak: {
      color: colors.success,
    },
    subjectLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
      marginTop: 2,
    },
    demoBadge: {
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    demoBadgeActive: {
      borderColor: colors.primary,
      backgroundColor: colors.surface,
    },
    demoBadgeText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    demoBadgeTextActive: {
      color: colors.primary,
      fontWeight: '700',
    },
    bossCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      padding: 16,
      gap: 14,
    },
    bossHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 10,
    },
    bossTitleCol: {
      flex: 1,
      gap: 3,
    },
    bossTypeTag: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.primary,
      letterSpacing: 0.6,
    },
    missionTitle: {
      fontSize: 19,
      fontWeight: '800',
      color: colors.textPrimary,
      lineHeight: 24,
    },
    blocksPill: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    blocksPillText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.textSecondary,
    },
    emblemStage: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 6,
    },
    floatingDamageBadge: {
      position: 'absolute',
      top: 10,
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderRadius: 999,
      paddingHorizontal: 14,
      paddingVertical: 6,
    },
    floatingDamageText: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.primary,
      letterSpacing: 0.5,
    },
    timerCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      paddingVertical: 16,
      paddingHorizontal: 16,
      alignItems: 'center',
      gap: 12,
    },
    timerCardActive: {
      borderColor: colors.primary,
      borderWidth: 1.5,
    },
    timerCardBreak: {
      borderColor: colors.success,
      borderWidth: 1.5,
    },
    timerStatusPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 5,
    },
    timerStatusPillBreak: {
      borderColor: colors.success,
    },
    statusDot: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
    },
    statusDotActive: {
      backgroundColor: colors.primary,
    },
    statusDotBreak: {
      backgroundColor: colors.success,
    },
    statusDotPaused: {
      backgroundColor: colors.textSecondary,
    },
    statusDotIdle: {
      backgroundColor: colors.border,
    },
    timerStatusText: {
      fontSize: 10,
      fontWeight: '700',
      color: colors.textSecondary,
      letterSpacing: 0.8,
    },
    timerStatusTextActive: {
      color: colors.primary,
    },
    timerStatusTextBreak: {
      color: colors.success,
    },
    clockRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      marginVertical: 2,
    },
    clockDigits: {
      fontSize: 52,
      fontWeight: '800',
      color: colors.textPrimary,
      fontVariant: ['tabular-nums'],
      lineHeight: 58,
    },
    clockColon: {
      fontSize: 44,
      fontWeight: '800',
      color: colors.primary,
      lineHeight: 54,
      marginBottom: 4,
    },
    clockColonBreak: {
      color: colors.success,
    },
    chargeBarWrapper: {
      width: '100%',
      paddingHorizontal: 6,
    },
    rewardTagsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    breakHintText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.success,
    },
    rewardDot: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    rewardTagPrimary: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
    },
    rewardTagSecondary: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    feedbackBanner: {
      marginTop: 4,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    finalMinuteBanner: {
      marginTop: 2,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.primary,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 5,
    },
    finalMinuteText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
      textAlign: 'center',
    },
    feedbackText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.primary,
      textAlign: 'center',
    },
    feedbackTextBreak: {
      color: colors.success,
    },
    breakPrimaryBtn: {
      backgroundColor: colors.success,
      borderColor: colors.success,
    },
    controlsArea: {
      gap: 10,
    },
    primaryControlsRow: {
      flexDirection: 'row',
      gap: 10,
    },
    controlBtn: {
      flex: 1,
    },
    victoryOverlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: 'center',
      paddingHorizontal: 22,
    },
    victoryCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 22,
      gap: 16,
    },
    victoryBadge: {
      alignSelf: 'flex-start',
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.success,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    victoryBadgeText: {
      fontSize: 11,
      fontWeight: '800',
      color: colors.success,
      letterSpacing: 0.8,
    },
    victoryTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    victorySubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    victoryBold: {
      fontWeight: '700',
      color: colors.textPrimary,
    },
    rewardsBox: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      gap: 10,
    },
    rewardRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    rewardDivider: {
      height: 1,
      backgroundColor: colors.border,
    },
    rewardLabel: {
      fontSize: 13,
      color: colors.textSecondary,
      fontWeight: '500',
    },
    rewardValue: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    rewardValuePrimary: {
      fontSize: 15,
      fontWeight: '800',
      color: colors.primary,
    },
    rewardValueSuccess: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.success,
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
    dangerHighlight: {
      fontWeight: '800',
      color: colors.danger,
    },
    modalActionsRow: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 4,
    },
  });
}
