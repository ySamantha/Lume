import { StyleSheet, Text, View } from 'react-native';
import colors from '../theme/colors';

export default function ProfileScreen({ stats }) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Perfil do Estudante</Text>
        <Text style={styles.subtitle}>
          Nível {stats?.level || 1} • {stats?.focusedMinutes || 0} min focados
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    gap: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
});
