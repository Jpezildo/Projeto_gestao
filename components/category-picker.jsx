import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Colors } from '@/constants/colors';
import { useFinance } from '@/context/finance-context';

// Seletor de categorias em "chips". Permite criar categorias customizadas
// (botão +) e remover as customizadas com toque longo.
export function CategoryPicker({ selected, onSelect }) {
  const { categories, addCategory, deleteCategory } = useFinance();
  const [modalOpen, setModalOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const handleCreate = () => {
    const result = addCategory(newName);
    if (!result.ok) {
      Alert.alert('Atenção', result.error);
      return;
    }
    onSelect(result.category.name);
    setNewName('');
    setModalOpen(false);
  };

  const handleLongPress = (cat) => {
    if (cat.fixed) return;
    Alert.alert('Excluir categoria', `Remover a categoria "${cat.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          deleteCategory(cat.id);
          if (selected === cat.name) onSelect(null);
        },
      },
    ]);
  };

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {categories.map((cat) => {
          const active = selected === cat.name;
          return (
            <TouchableOpacity
              key={cat.id}
              style={[styles.chip, active && { backgroundColor: cat.color, borderColor: cat.color }]}
              onPress={() => onSelect(cat.name)}
              onLongPress={() => handleLongPress(cat)}>
              <Ionicons
                name={cat.icon}
                size={16}
                color={active ? Colors.white : cat.color}
              />
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat.name}</Text>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity style={styles.addChip} onPress={() => setModalOpen(true)}>
          <Ionicons name="add" size={18} color={Colors.primary} />
          <Text style={styles.addChipText}>Nova</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setModalOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.sheetTitle}>Nova categoria</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Educação, Saúde..."
              placeholderTextColor={Colors.textMuted}
              value={newName}
              onChangeText={setNewName}
              autoFocus
            />
            <View style={styles.sheetActions}>
              <TouchableOpacity style={[styles.sheetBtn, styles.cancelBtn]} onPress={() => setModalOpen(false)}>
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.sheetBtn, styles.saveBtn]} onPress={handleCreate}>
                <Text style={styles.saveBtnText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingVertical: 4 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  chipText: { color: Colors.text, fontWeight: '600' },
  chipTextActive: { color: Colors.white },
  addChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.primary,
  },
  addChipText: { color: Colors.primary, fontWeight: '700' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 24 },
  sheet: { backgroundColor: Colors.card, borderRadius: 16, padding: 20 },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.inputBg,
  },
  sheetActions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  sheetBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  cancelBtn: { backgroundColor: Colors.inputBg },
  cancelBtnText: { color: Colors.text, fontWeight: '600' },
  saveBtn: { backgroundColor: Colors.primary },
  saveBtnText: { color: Colors.white, fontWeight: '700' },
});
