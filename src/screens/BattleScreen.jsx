import { Modal, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import colors from '../theme/colors';

export default function BattleScreen({ boss, onClose }) {
  if (!boss) return null;

  return (
    <Modal visible={true} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <Text style={styles.title}>{boss.title}</Text>
        <Text style={styles.subtitle}>
          Arena de Batalha (implementação completa na Issue #7)
        </Text>
        <Button title="Voltar às Missões" variant="secondary" onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
