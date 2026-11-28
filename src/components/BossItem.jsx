import { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../theme/colors';
import HealthBar from './HealthBar';

const BOSS_ASSETS = {
  easy: require('../assets/gosminha.jpg'),
  medium: require('../assets/gosmaBrava.jpg'),
  hard: require('../assets/gosmaRei.jpg'),
};

const BOSS_SLEEPING_ASSETS = {
  easy: require('../assets/gosminhaDormindo.jpg'),
  medium: require('../assets/gosmaBravaDormindo.jpg'),
  hard: require('../assets/gosmaReiDormindo.jpg'),
};

export function resolveBossTier(type = '') {
  const normalized = (type || '').toLowerCase();
  if (
    normalized.includes('rei') ||
    normalized.includes('drag') ||
    normalized.includes('dif') ||
    normalized === 'hard'
  ) {
    return 'hard';
  }
  if (
    normalized.includes('brava') ||
    normalized.includes('golem') ||
    normalized.includes('méd') ||
    normalized.includes('med') ||
    normalized === 'medium'
  ) {
    return 'medium';
  }
  return 'easy';
}

export function resolveBossDisplayName(bossName = '', difficulty = '') {
  const tier = resolveBossTier(bossName || difficulty);
  if (tier === 'hard') return 'Gosma Rei';
  if (tier === 'medium') return 'Gosma Brava';
  return 'Gosminha';
}

export function getBossXpReward(typeOrDifficulty = '') {
  const tier = resolveBossTier(typeOrDifficulty);
  if (tier === 'hard') return 600;
  if (tier === 'medium') return 300;
  return 100;
}

export function getBossDeleteXpPenalty(typeOrDifficulty = '') {
  const tier = resolveBossTier(typeOrDifficulty);
  if (tier === 'hard') return 100;
  if (tier === 'medium') return 50;
  return 20;
}

export function getXpForNextLevel(level = 1) {
  return Math.max(1, level) * 200;
}

export function BossEmblem({
  type = 'Gosminha',
  size = 64,
  defeated = false,
  animated = true,
  sleeping = false,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const tier = resolveBossTier(type);
  const isSleeping = sleeping && !defeated;
  const imageSource = isSleeping
    ? BOSS_SLEEPING_ASSETS[tier] || BOSS_SLEEPING_ASSETS.easy
    : BOSS_ASSETS[tier] || BOSS_ASSETS.easy;
  const shouldAnimate = !defeated && animated;

  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!shouldAnimate) {
      bounceAnim.setValue(0);
      return undefined;
    }

    const loop = isSleeping
      ? Animated.loop(
          Animated.sequence([
            Animated.timing(bounceAnim, {
              toValue: 1,
              duration: 1350,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(bounceAnim, {
              toValue: 0,
              duration: 1350,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        )
      : Animated.loop(
          Animated.sequence([
            Animated.timing(bounceAnim, {
              toValue: 1,
              duration: 550,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(bounceAnim, {
              toValue: -1,
              duration: 600,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(bounceAnim, {
              toValue: 0,
              duration: 500,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        );

    loop.start();
    return () => loop.stop();
  }, [shouldAnimate, isSleeping, bounceAnim]);

  const translateY = bounceAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: isSleeping ? [0, 0, 1] : [-3, 0, 2.5],
  });

  const scaleY = bounceAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: isSleeping ? [1, 1, 0.965] : [1.05, 1, 0.93],
  });

  const scaleX = bounceAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: isSleeping ? [1, 1, 1.025] : [0.96, 1, 1.06],
  });

  return (
    <View
      style={[
        styles.emblemFrame,
        {
          width: size,
          height: size,
          borderColor:
            defeated || isSleeping ? colors.success : colors.border,
        },
      ]}
    >
      <Animated.View
        style={{
          transform: shouldAnimate
            ? [{ translateY }, { scaleX }, { scaleY }]
            : [],
        }}
      >
        <Image
          source={imageSource}
          style={[
            styles.emblemImage,
            {
              width: size * 1.12,
              height: size * 1.12,
            },
            defeated && styles.emblemImageDefeated,
          ]}
          resizeMode="cover"
        />
      </Animated.View>
    </View>
  );
}

export default function BossItem({ boss, onPress, onDelete }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (!boss) return null;

  const {
    title,
    subject,
    bossName = 'Gosminha',
    difficulty = 'easy',
    hp = 500,
    maxHp = 500,
    defeated = false,
  } = boss;

  const displayBossName = resolveBossDisplayName(bossName, difficulty);
  const blocksRemaining = Math.max(0, Math.ceil(hp / 250));

  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={() => onPress && onPress(boss)}
      disabled={defeated && !onPress}
      accessibilityRole="button"
      accessibilityLabel={`Missão ${title}, ${subject || 'Geral'}, ${displayBossName}, ${hp} de ${maxHp} HP`}
      style={[styles.card, defeated && styles.cardDefeated]}
    >
      <View style={styles.topRow}>
        <BossEmblem
          type={displayBossName}
          size={64}
          defeated={defeated}
          animated={!defeated}
        />

        <View style={styles.infoColumn}>
          <Text style={styles.subjectText} numberOfLines={1}>
            {subject || 'Geral'}
          </Text>
          <Text style={styles.bossTagText} numberOfLines={1}>
            {displayBossName}
          </Text>

          <Text
            style={[styles.titleText, defeated && styles.titleDefeated]}
            numberOfLines={2}
          >
            {title}
          </Text>
        </View>

        <View style={styles.statusColumn}>
          {defeated ? (
            <View style={styles.defeatedBadge}>
              <Text style={styles.defeatedBadgeText}>ABATIDO</Text>
            </View>
          ) : (
            <View style={styles.actionsRow}>
              <View style={styles.actionBadge}>
                <Text style={styles.actionBadgeText}>Focar →</Text>
              </View>
              {onDelete ? (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => onDelete(boss)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel={`Excluir chefão ${title}`}
                  style={styles.deleteIconBtn}
                >
                  <Text style={styles.deleteIconText}>✕</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )}
        </View>
      </View>

      <View style={styles.divider} />

      <HealthBar
        current={hp}
        max={maxHp}
        color={defeated ? colors.success : colors.danger}
        height={8}
        label={
          defeated
            ? 'MISSÃO CONCLUÍDA'
            : `${blocksRemaining} ${blocksRemaining === 1 ? 'BLOCO RESTANTE' : 'BLOCOS RESTANTES'}`
        }
        valueText={`${hp} / ${maxHp} HP`}
      />
    </TouchableOpacity>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 16,
      gap: 12,
    },
    cardDefeated: {
      opacity: 0.85,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    infoColumn: {
      flex: 1,
      gap: 3,
    },
    subjectText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    bossTagText: {
      fontSize: 12,
      color: colors.textSecondary,
      fontWeight: '500',
    },
    titleText: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.textPrimary,
      lineHeight: 22,
    },
    titleDefeated: {
      textDecorationLine: 'line-through',
      color: colors.textSecondary,
    },
    statusColumn: {
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
    actionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    deleteIconBtn: {
      width: 28,
      height: 28,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    deleteIconText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.textSecondary,
    },
    actionBadge: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 6,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    actionBadgeText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
    },
    defeatedBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: colors.success,
      backgroundColor: colors.background,
    },
    defeatedBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.success,
      letterSpacing: 0.4,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
    },
    emblemFrame: {
      backgroundColor: colors.emblemBg,
      borderWidth: 1,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    emblemImage: {
      borderRadius: 11,
    },
    emblemImageDefeated: {
      opacity: 0.55,
    },
  });
}
