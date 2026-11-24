import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import BattleScreen from './src/screens/BattleScreen';
import MissionsScreen from './src/screens/MissionsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import colors from './src/theme/colors';

const STORAGE_KEY = '@lume:state_v1';

const INITIAL_BOSSES = [
  {
    id: 'boss-1',
    title: 'TCC: Capítulo 1',
    subject: 'Trabalho de Conclusão',
    difficulty: 'medium',
    difficultyLabel: 'Médio',
    bossName: 'Golem',
    hp: 500,
    maxHp: 1500,
    defeated: false,
    defeatedAt: null,
  },
  {
    id: 'boss-2',
    title: 'Lista de Cálculo',
    subject: 'Cálculo I',
    difficulty: 'easy',
    difficultyLabel: 'Fácil',
    bossName: 'Goblin',
    hp: 500,
    maxHp: 500,
    defeated: false,
    defeatedAt: null,
  },
];

const INITIAL_STATS = {
  level: 1,
  xp: 200,
  focusedMinutes: 100,
  focusBlocksCompleted: 4,
};

export default function App() {
  const [bosses, setBosses] = useState(INITIAL_BOSSES);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [activeTab, setActiveTab] = useState('missions'); // 'missions' | 'profile'
  const [selectedBossId, setSelectedBossId] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadPersistedState() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw !== null) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.bosses) && parsed.bosses.length > 0) {
            setBosses(parsed.bosses);
          }
          if (parsed.stats) {
            setStats(parsed.stats);
          }
        }
      } catch (error) {
        console.error('Erro ao carregar dados do AsyncStorage:', error);
      } finally {
        setIsLoaded(true);
      }
    }

    loadPersistedState();
  }, []);

  async function persistState(nextBosses, nextStats) {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          bosses: nextBosses,
          stats: nextStats,
        })
      );
    } catch (error) {
      console.error('Erro ao salvar dados no AsyncStorage:', error);
    }
  }

  function handleAddBoss({ title, subject, difficulty }) {
    const difficultyConfig = {
      easy: { label: 'Fácil', bossName: 'Goblin', maxHp: 500 },
      medium: { label: 'Médio', bossName: 'Golem', maxHp: 1500 },
      hard: { label: 'Difícil', bossName: 'Dragão', maxHp: 3000 },
    };

    const config = difficultyConfig[difficulty] || difficultyConfig.easy;

    const newBoss = {
      id: `boss-${Date.now()}`,
      title: title.trim(),
      subject: (subject || 'Geral').trim(),
      difficulty,
      difficultyLabel: config.label,
      bossName: config.bossName,
      hp: config.maxHp,
      maxHp: config.maxHp,
      defeated: false,
      defeatedAt: null,
    };

    const nextBosses = [newBoss, ...bosses];
    setBosses(nextBosses);
    persistState(nextBosses, stats);
  }

  function handleCompleteFocusBlock(bossId) {
    let bossJustDefeated = false;
    let levelUpOccurred = false;

    const nextBosses = bosses.map((boss) => {
      if (boss.id !== bossId || boss.defeated) return boss;

      const nextHp = Math.max(0, boss.hp - 250);
      const isNowDefeated = nextHp <= 0;

      if (isNowDefeated) {
        bossJustDefeated = true;
      }

      return {
        ...boss,
        hp: nextHp,
        defeated: isNowDefeated,
        defeatedAt: isNowDefeated ? new Date().toISOString() : boss.defeatedAt,
      };
    });

    let nextXp = stats.xp + (bossJustDefeated ? 300 : 0);
    let nextLevel = stats.level;

    while (nextXp >= 500) {
      nextXp -= 500;
      nextLevel += 1;
      levelUpOccurred = true;
    }

    const nextStats = {
      ...stats,
      level: nextLevel,
      xp: nextXp,
      focusedMinutes: stats.focusedMinutes + 25,
      focusBlocksCompleted: (stats.focusBlocksCompleted || 0) + 1,
    };

    setBosses(nextBosses);
    setStats(nextStats);
    persistState(nextBosses, nextStats);

    return {
      bossJustDefeated,
      levelUpOccurred,
      nextLevel,
      nextXp,
    };
  }

  const selectedBoss = bosses.find((b) => b.id === selectedBossId) || null;

  if (!isLoaded) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      <View style={styles.container}>
        <View style={styles.headerBar}>
          <View>
            <Text style={styles.brandTitle}>LUME</Text>
            <Text style={styles.brandSubtitle}>Caderno de Foco & Combate</Text>
          </View>
          <View style={styles.levelPill}>
            <Text style={styles.levelPillText}>NÍVEL {stats.level}</Text>
          </View>
        </View>

        <View style={styles.screenArea}>
          {activeTab === 'missions' ? (
            <MissionsScreen
              bosses={bosses}
              stats={stats}
              onSelectBoss={(boss) => setSelectedBossId(boss.id)}
              onAddBoss={handleAddBoss}
            />
          ) : (
            <ProfileScreen bosses={bosses} stats={stats} />
          )}
        </View>

        <View style={styles.tabBar}>
          <TouchableOpacity
            activeOpacity={0.75}
            style={[
              styles.tabButton,
              activeTab === 'missions' && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab('missions')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'missions' && styles.tabTextActive,
              ]}
            >
              Missões
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            style={[
              styles.tabButton,
              activeTab === 'profile' && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab('profile')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'profile' && styles.tabTextActive,
              ]}
            >
              Perfil & Histórico
            </Text>
          </TouchableOpacity>
        </View>

        {selectedBoss ? (
          <BattleScreen
            boss={selectedBoss}
            stats={stats}
            onClose={() => setSelectedBossId(null)}
            onCompleteFocusBlock={() =>
              handleCompleteFocusBlock(selectedBoss.id)
            }
          />
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 0,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerBar: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 2,
    color: colors.textPrimary,
  },
  brandSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  levelPill: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  levelPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.6,
  },
  screenArea: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 12,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonActive: {
    backgroundColor: colors.background,
    borderColor: colors.border,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
});
