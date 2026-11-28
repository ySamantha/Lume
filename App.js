import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { useEffect, useMemo, useState } from 'react';
import {
  Appearance,
  Image,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  getBossDeleteXpPenalty,
  getBossXpReward,
  getXpForNextLevel,
} from './src/components/BossItem';
import { DEFAULT_HERO } from './src/components/HeroAvatar';
import BattleScreen from './src/screens/BattleScreen';
import MissionsScreen from './src/screens/MissionsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { darkColors, lightColors, ThemeContext } from './src/theme/colors';

const LOGO_ICON = require('./src/assets/logoIcon.png');

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

const STORAGE_KEY = '@lume:state_v2';

const INITIAL_BOSSES = [];

const INITIAL_STATS = {
  level: 1,
  xp: 0,
  focusedMinutes: 0,
  focusBlocksCompleted: 0,
};

function ThemeIcon({ isDark, colors }) {
  if (isDark) {
    /* Ícone minimalista de Sol (linhas geométricas nativas) */
    return (
      <View style={iconStyles.box}>
        <View
          style={[
            iconStyles.sunRay,
            { backgroundColor: colors.primary, transform: [{ rotate: '0deg' }] },
          ]}
        />
        <View
          style={[
            iconStyles.sunRay,
            { backgroundColor: colors.primary, transform: [{ rotate: '45deg' }] },
          ]}
        />
        <View
          style={[
            iconStyles.sunRay,
            { backgroundColor: colors.primary, transform: [{ rotate: '90deg' }] },
          ]}
        />
        <View
          style={[
            iconStyles.sunRay,
            { backgroundColor: colors.primary, transform: [{ rotate: '135deg' }] },
          ]}
        />
        <View
          style={[
            iconStyles.sunMask,
            { backgroundColor: colors.surface },
          ]}
        />
        <View
          style={[
            iconStyles.sunCore,
            {
              borderColor: colors.primary,
              backgroundColor: colors.surface,
            },
          ]}
        />
      </View>
    );
  }

  /* Ícone minimalista de Lua Crescente (formas geométricas nativas) */
  return (
    <View style={iconStyles.box}>
      <View
        style={[
          iconStyles.moonBody,
          { backgroundColor: colors.textPrimary },
        ]}
      >
        <View
          style={[
            iconStyles.moonCutout,
            { backgroundColor: colors.surface },
          ]}
        />
      </View>
    </View>
  );
}

const iconStyles = StyleSheet.create({
  box: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunRay: {
    position: 'absolute',
    width: 16,
    height: 1.6,
    borderRadius: 1,
  },
  sunMask: {
    position: 'absolute',
    width: 10.5,
    height: 10.5,
    borderRadius: 5.25,
  },
  sunCore: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.6,
  },
  moonBody: {
    width: 13,
    height: 13,
    borderRadius: 6.5,
    overflow: 'hidden',
  },
  moonCutout: {
    position: 'absolute',
    top: -2.5,
    right: -3,
    width: 11,
    height: 11,
    borderRadius: 5.5,
  },
});

export default function App() {
  const [bosses, setBosses] = useState(INITIAL_BOSSES);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [hero, setHero] = useState(DEFAULT_HERO);
  const [isDark, setIsDark] = useState(
    Appearance.getColorScheme() === 'dark'
  );
  const [activeTab, setActiveTab] = useState('missions'); // 'missions' | 'profile'
  const [selectedBossId, setSelectedBossId] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const colors = isDark ? darkColors : lightColors;
  const styles = useMemo(() => createStyles(colors), [colors]);

  useEffect(() => {
    async function loadPersistedState() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw !== null) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.bosses)) {
            setBosses(parsed.bosses);
          }
          if (parsed.stats) {
            let loadedLevel = parsed.stats.level || 1;
            let loadedXp = parsed.stats.xp || 0;
            while (loadedXp >= getXpForNextLevel(loadedLevel)) {
              loadedXp -= getXpForNextLevel(loadedLevel);
              loadedLevel += 1;
            }
            setStats({
              ...INITIAL_STATS,
              ...parsed.stats,
              level: loadedLevel,
              xp: loadedXp,
            });
          }
          if (parsed.hero) {
            setHero({ ...DEFAULT_HERO, ...parsed.hero });
          }
          if (parsed.theme === 'dark' || parsed.theme === 'light') {
            setIsDark(parsed.theme === 'dark');
          }
        }
      } catch (error) {
        console.error('Erro ao carregar dados do AsyncStorage:', error);
      } finally {
        setIsLoaded(true);
      }
    }

    loadPersistedState();

    async function setupNotifications() {
      if (Platform.OS === 'web') return;
      try {
        if (Platform.OS === 'android') {
          await Notifications.setNotificationChannelAsync('lume-pomodoro', {
            name: 'Lume Pomodoro',
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 120, 250],
          });
        }
        const { status: existingStatus } =
          await Notifications.getPermissionsAsync();
        if (existingStatus !== 'granted') {
          await Notifications.requestPermissionsAsync();
        }
      } catch (error) {
        console.warn('Permissão de notificações não disponível:', error);
      }
    }

    setupNotifications();
  }, []);

  async function persistState(
    nextBosses,
    nextStats,
    nextIsDark = isDark,
    nextHero = hero
  ) {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          bosses: nextBosses,
          stats: nextStats,
          hero: nextHero,
          theme: nextIsDark ? 'dark' : 'light',
        })
      );
    } catch (error) {
      console.error('Erro ao salvar dados no AsyncStorage:', error);
    }
  }

  function handleUpdateHero(nextHero) {
    const mergedHero = { ...DEFAULT_HERO, ...nextHero };
    setHero(mergedHero);
    persistState(bosses, stats, isDark, mergedHero);
  }

  function handleToggleTheme() {
    const nextIsDark = !isDark;
    setIsDark(nextIsDark);
    persistState(bosses, stats, nextIsDark, hero);
  }

  function handleAddBoss({ title, subject, difficulty }) {
    const difficultyConfig = {
      easy: { label: 'Fácil', bossName: 'Gosminha', maxHp: 500, xpReward: 100 },
      medium: {
        label: 'Médio',
        bossName: 'Gosma Brava',
        maxHp: 1500,
        xpReward: 300,
      },
      hard: { label: 'Difícil', bossName: 'Gosma Rei', maxHp: 3000, xpReward: 600 },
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
      xpReward: config.xpReward,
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
    let xpEarned = 0;

    const nextBosses = bosses.map((boss) => {
      if (boss.id !== bossId || boss.defeated) return boss;

      const nextHp = Math.max(0, boss.hp - 250);
      const isNowDefeated = nextHp <= 0;

      if (isNowDefeated) {
        bossJustDefeated = true;
        xpEarned =
          boss.xpReward || getBossXpReward(boss.bossName || boss.difficulty);
      }

      return {
        ...boss,
        hp: nextHp,
        defeated: isNowDefeated,
        defeatedAt: isNowDefeated ? new Date().toISOString() : boss.defeatedAt,
      };
    });

    let nextXp = stats.xp + xpEarned;
    let nextLevel = stats.level;

    while (nextXp >= getXpForNextLevel(nextLevel)) {
      nextXp -= getXpForNextLevel(nextLevel);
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
      xpEarned,
      nextLevel,
      nextXp,
    };
  }

  function handleAbandonBattle(bossId) {
    const nextBosses = bosses.map((boss) => {
      if (boss.id !== bossId || boss.defeated) return boss;

      const nextHp = Math.min(boss.maxHp, boss.hp + 250);
      return {
        ...boss,
        hp: nextHp,
      };
    });

    setBosses(nextBosses);
    persistState(nextBosses, stats);
  }

  function handleDeleteBoss(bossId) {
    const target = bosses.find((b) => b.id === bossId);
    if (!target || target.defeated) return { penalty: 0 };

    const penalty = getBossDeleteXpPenalty(
      target.bossName || target.difficulty
    );
    const nextBosses = bosses.filter((b) => b.id !== bossId);
    const nextXp = Math.max(0, stats.xp - penalty);
    const nextStats = {
      ...stats,
      xp: nextXp,
    };

    if (selectedBossId === bossId) {
      setSelectedBossId(null);
    }

    setBosses(nextBosses);
    setStats(nextStats);
    persistState(nextBosses, nextStats);

    return { penalty };
  }

  const selectedBoss = bosses.find((b) => b.id === selectedBossId) || null;
  const themeValue = useMemo(
    () => ({ colors, isDark, toggleTheme: handleToggleTheme }),
    [colors, isDark, bosses, stats]
  );

  if (!isLoaded) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor={colors.background}
        />
      </SafeAreaView>
    );
  }

  return (
    <ThemeContext.Provider value={themeValue}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor={colors.background}
        />

        <View style={styles.container}>
          <View style={styles.headerBar}>
            <View style={styles.brandRow}>
              <View style={styles.logoBadge}>
                <Image
                  source={LOGO_ICON}
                  style={styles.logoImage}
                  resizeMode="contain"
                  accessibilityLabel="Logo Lume"
                />
              </View>
              <Text style={styles.brandTitle}>Lume</Text>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={handleToggleTheme}
                accessibilityRole="switch"
                accessibilityLabel={
                  isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'
                }
                accessibilityState={{ checked: isDark }}
                style={styles.themeToggleBtn}
              >
                <ThemeIcon isDark={isDark} colors={colors} />
              </TouchableOpacity>

              <View style={styles.levelPill}>
                <Text style={styles.levelPillText}>NÍVEL {stats.level}</Text>
              </View>
            </View>
          </View>

          <View style={styles.screenArea}>
            {activeTab === 'missions' ? (
              <MissionsScreen
                bosses={bosses}
                stats={stats}
                hero={hero}
                onSelectBoss={(boss) => setSelectedBossId(boss.id)}
                onAddBoss={handleAddBoss}
                onDeleteBoss={handleDeleteBoss}
              />
            ) : (
              <ProfileScreen
                bosses={bosses}
                stats={stats}
                hero={hero}
                onUpdateHero={handleUpdateHero}
              />
            )}
          </View>

          <View style={styles.tabBar}>
            <TouchableOpacity
              activeOpacity={0.75}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === 'missions' }}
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
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === 'profile' }}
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
                Perfil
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
              onAbandonBattle={() => handleAbandonBattle(selectedBoss.id)}
            />
          ) : null}
        </View>
      </SafeAreaView>
    </ThemeContext.Provider>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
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
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    logoBadge: {
      width: 56,
      height: 40,
      borderRadius: 10,
      backgroundColor: '#FFFFFF',
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      paddingHorizontal: 4,
      paddingVertical: 3,
    },
    logoImage: {
      width: 48,
      height: 34,
    },
    brandTitle: {
      fontSize: 22,
      fontWeight: '800',
      letterSpacing: 0.4,
      color: colors.textPrimary,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    themeToggleBtn: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 17,
      width: 34,
      height: 34,
      alignItems: 'center',
      justifyContent: 'center',
    },
    levelPill: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 6,
      minHeight: 32,
      justifyContent: 'center',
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
}
