import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../theme/colors';
import { BossEmblem } from './BossItem';
import Button from './Button';
import Input from './Input';

const DIFFICULTIES = [
  {
    key: 'easy',
    label: 'Fácil',
    bossName: 'Gosminha',
    hp: 500,
    xp: 100,
    blocks: '2 blocos',
  },
  {
    key: 'medium',
    label: 'Médio',
    bossName: 'Gosma Brava',
    hp: 1500,
    xp: 300,
    blocks: '6 blocos',
  },
  {
    key: 'hard',
    label: 'Difícil',
    bossName: 'Gosma Rei',
    hp: 3000,
    xp: 600,
    blocks: '12 blocos',
  },
];

export default function CreateBossModal({ visible, onClose, onCreate }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [difficulty, setDifficulty] = useState('easy');
  const [errorMsg, setErrorMsg] = useState('');

  function handleResetAndClose() {
    setTitle('');
    setSubject('');
    setDifficulty('easy');
    setErrorMsg('');
    if (onClose) onClose();
  }

  function handleSubmit() {
    if (!title.trim()) {
      setErrorMsg('Informe o nome da tarefa ou entrega acadêmica.');
      return;
    }

    onCreate({
      title: title.trim(),
      subject: subject.trim() || 'Geral',
      difficulty,
    });

    handleResetAndClose();
  }

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleResetAndClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.modalTag}>NOVA MISSÃO ACADÊMICA</Text>
              <Text style={styles.modalTitle}>Invocar Chefão</Text>
            </View>
            <TouchableOpacity
              onPress={handleResetAndClose}
              accessibilityRole="button"
              accessibilityLabel="Fechar modal"
              style={styles.closeBtn}
            >
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.formArea}>
            <Input
              label="Nome da tarefa / entrega"
              placeholder="Ex: TCC Capítulo 1, Lista de Cálculo..."
              value={title}
              onChangeText={(text) => {
                setTitle(text);
                if (errorMsg) setErrorMsg('');
              }}
            />

            <Input
              label="Disciplina"
              placeholder="Ex: Cálculo I, Engenharia de Software..."
              value={subject}
              onChangeText={setSubject}
            />

            <View style={styles.difficultySection}>
              <Text style={styles.sectionLabel}>DIFICULDADE & CHEFÃO</Text>

              <View style={styles.difficultyList}>
                {DIFFICULTIES.map((item) => {
                  const isSelected = difficulty === item.key;
                  return (
                    <TouchableOpacity
                      key={item.key}
                      activeOpacity={0.75}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => setDifficulty(item.key)}
                      style={[
                        styles.difficultyCard,
                        isSelected && styles.difficultyCardSelected,
                      ]}
                    >
                      <BossEmblem
                        type={item.bossName}
                        size={52}
                        animated={isSelected}
                      />

                      <View style={styles.difficultyTextCol}>
                        <Text
                          style={[
                            styles.difficultyTitle,
                            isSelected && styles.difficultyTitleSelected,
                          ]}
                        >
                          {item.label} • {item.bossName}
                        </Text>
                        <Text style={styles.difficultySub}>
                          {item.hp} HP • {item.blocks} • +{item.xp} XP
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.radioOuter,
                          isSelected && styles.radioOuterSelected,
                        ]}
                      >
                        {isSelected ? <View style={styles.radioInner} /> : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
          </View>

          <View style={styles.footerRow}>
            <Button
              title="Cancelar"
              variant="secondary"
              onPress={handleResetAndClose}
              style={styles.footerBtn}
            />
            <Button
              title="Cadastrar Chefão"
              variant="primary"
              onPress={handleSubmit}
              style={styles.footerBtn}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: 'center',
      paddingHorizontal: 20,
    },
    sheet: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 20,
      gap: 18,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    modalTag: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.primary,
      letterSpacing: 0.8,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: '700',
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
    formArea: {
      gap: 14,
    },
    difficultySection: {
      gap: 8,
    },
    sectionLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
      letterSpacing: 0.3,
    },
    difficultyList: {
      gap: 8,
    },
    difficultyCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 10,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      gap: 12,
    },
    difficultyCardSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.surface,
    },
    difficultyTextCol: {
      flex: 1,
      gap: 2,
    },
    difficultyTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    difficultyTitleSelected: {
      color: colors.primary,
    },
    difficultySub: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    radioOuter: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioOuterSelected: {
      borderColor: colors.primary,
    },
    radioInner: {
      width: 9,
      height: 9,
      borderRadius: 4.5,
      backgroundColor: colors.primary,
    },
    errorText: {
      fontSize: 13,
      color: colors.danger,
      fontWeight: '600',
    },
    footerRow: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 4,
    },
    footerBtn: {
      flex: 1,
    },
  });
}
