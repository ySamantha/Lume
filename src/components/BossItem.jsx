import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import colors from '../theme/colors';
import HealthBar from './HealthBar';

export function BossEmblem({ type = 'Goblin', size = 54, defeated = false }) {
  const normalized = (type || '').toLowerCase();
  const strokeColor = defeated ? colors.success : colors.textPrimary;
  const accentColor = defeated ? colors.success : colors.primary;
  const scale = size / 54;

  const isDragon =
    normalized.includes('drag') || normalized.includes('dif');
  const isGolem =
    normalized.includes('golem') || normalized.includes('méd') || normalized.includes('med');

  return (
    <View
      style={[
        styles.emblemFrame,
        {
          width: size,
          height: size,
          borderColor: colors.border,
        },
      ]}
    >
      {isDragon ? (
        /* Dragão (Difícil): brasão concêntrico com chifres angulares e núcleo vertical */
        <View style={[styles.artCanvas, { transform: [{ scale }] }]}>
          <View style={[styles.dragonOuterRing, { borderColor: strokeColor }]} />
          <View style={[styles.dragonHornLeft, { borderColor: strokeColor }]} />
          <View style={[styles.dragonHornRight, { borderColor: strokeColor }]} />
          <View style={[styles.dragonDiamond, { borderColor: strokeColor }]}>
            <View style={[styles.dragonSlit, { backgroundColor: accentColor }]} />
          </View>
        </View>
      ) : isGolem ? (
        /* Golem (Médio): monólito geométrico duplo com visor horizontal */
        <View style={[styles.artCanvas, { transform: [{ scale }] }]}>
          <View style={[styles.golemPillarLeft, { borderColor: strokeColor }]} />
          <View style={[styles.golemPillarRight, { borderColor: strokeColor }]} />
          <View style={[styles.golemBody, { borderColor: strokeColor }]}>
            <View style={[styles.golemVisor, { borderColor: strokeColor }]}>
              <View style={[styles.golemCore, { backgroundColor: accentColor }]} />
            </View>
            <View style={[styles.golemRunes, { borderColor: strokeColor }]} />
          </View>
        </View>
      ) : (
        /* Goblin (Fácil): losango angular com orelhas pontiagudas e olhos geométricos */
        <View style={[styles.artCanvas, { transform: [{ scale }] }]}>
          <View style={[styles.goblinEarLeft, { borderColor: strokeColor }]} />
          <View style={[styles.goblinEarRight, { borderColor: strokeColor }]} />
          <View style={[styles.goblinHead, { borderColor: strokeColor }]}>
            <View style={styles.goblinEyesRow}>
              <View style={[styles.goblinEye, { backgroundColor: accentColor }]} />
              <View style={[styles.goblinEye, { backgroundColor: accentColor }]} />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

export default function BossItem({ boss, onPress }) {
  if (!boss) return null;

  const {
    title,
    subject,
    bossName = 'Goblin',
    difficultyLabel = 'Fácil',
    hp = 500,
    maxHp = 500,
    defeated = false,
  } = boss;

  const blocksRemaining = Math.max(0, Math.ceil(hp / 250));

  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={() => onPress && onPress(boss)}
      disabled={defeated && !onPress}
      style={[styles.card, defeated && styles.cardDefeated]}
    >
      <View style={styles.topRow}>
        <BossEmblem type={bossName} size={54} defeated={defeated} />

        <View style={styles.infoColumn}>
          <View style={styles.metaRow}>
            <Text style={styles.subjectText} numberOfLines={1}>
              {subject || 'Geral'}
            </Text>
            <Text style={styles.dotSeparator}>•</Text>
            <Text style={styles.bossTagText}>
              {bossName} ({difficultyLabel})
            </Text>
          </View>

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
            <View style={styles.actionBadge}>
              <Text style={styles.actionBadgeText}>Focar →</Text>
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
            : `${blocksRemaining} ${blocksRemaining === 1 ? 'BLOCO RESTANTE' : 'BLOCOS RESTANTES'} (25 MIN)`
        }
        valueText={`${hp} / ${maxHp} HP`}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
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
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  subjectText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  dotSeparator: {
    fontSize: 12,
    color: colors.textSecondary,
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
    fontWeight: '600',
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
    backgroundColor: colors.background,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  artCanvas: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /* Goblin Line Art */
  goblinHead: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    backgroundColor: colors.surface,
    transform: [{ rotate: '45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  goblinEarLeft: {
    position: 'absolute',
    left: 7,
    top: 18,
    width: 10,
    height: 10,
    borderLeftWidth: 1.5,
    borderTopWidth: 1.5,
    transform: [{ rotate: '-15deg' }],
  },
  goblinEarRight: {
    position: 'absolute',
    right: 7,
    top: 18,
    width: 10,
    height: 10,
    borderRightWidth: 1.5,
    borderTopWidth: 1.5,
    transform: [{ rotate: '15deg' }],
  },
  goblinEyesRow: {
    flexDirection: 'row',
    gap: 4,
    transform: [{ rotate: '-45deg' }],
  },
  goblinEye: {
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
  },
  /* Golem Line Art */
  golemBody: {
    width: 26,
    height: 28,
    borderWidth: 1.5,
    borderRadius: 4,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingVertical: 4,
  },
  golemPillarLeft: {
    position: 'absolute',
    left: 8,
    width: 6,
    height: 20,
    borderWidth: 1.5,
    borderRadius: 2,
  },
  golemPillarRight: {
    position: 'absolute',
    right: 8,
    width: 6,
    height: 20,
    borderWidth: 1.5,
    borderRadius: 2,
  },
  golemVisor: {
    width: 16,
    height: 7,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  golemCore: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  golemRunes: {
    width: 12,
    height: 4,
    borderTopWidth: 1.2,
    borderBottomWidth: 1.2,
  },
  /* Dragon Line Art */
  dragonOuterRing: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.2,
  },
  dragonHornLeft: {
    position: 'absolute',
    top: 8,
    left: 11,
    width: 10,
    height: 10,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    transform: [{ rotate: '15deg' }],
  },
  dragonHornRight: {
    position: 'absolute',
    top: 8,
    right: 11,
    width: 10,
    height: 10,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    transform: [{ rotate: '-15deg' }],
  },
  dragonDiamond: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    backgroundColor: colors.surface,
    transform: [{ rotate: '45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  dragonSlit: {
    width: 3,
    height: 11,
    borderRadius: 2,
    transform: [{ rotate: '-45deg' }],
  },
});
