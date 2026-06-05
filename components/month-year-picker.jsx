import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { MONTHS } from '@/constants/categories';
import { Colors } from '@/constants/colors';
import { formatMonthYear } from '@/utils/format';

// Controle de filtro por mês/ano usado nas telas de Lista e Resumo.
// value: { month (0-11), year }, onChange: (next) => void
export function MonthYearPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [draftYear, setDraftYear] = useState(value.year);

  const shift = (delta) => {
    let month = value.month + delta;
    let year = value.year;
    if (month < 0) {
      month = 11;
      year -= 1;
    } else if (month > 11) {
      month = 0;
      year += 1;
    }
    onChange({ month, year });
  };

  const openModal = () => {
    setDraftYear(value.year);
    setOpen(true);
  };

  const selectMonth = (month) => {
    onChange({ month, year: draftYear });
    setOpen(false);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.arrow} onPress={() => shift(-1)} accessibilityLabel="Mês anterior">
        <Ionicons name="chevron-back" size={22} color={Colors.primary} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.label} onPress={openModal}>
        <Ionicons name="calendar" size={16} color={Colors.primary} />
        <Text style={styles.labelText}>{formatMonthYear(value.month, value.year)}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.arrow} onPress={() => shift(1)} accessibilityLabel="Próximo mês">
        <Ionicons name="chevron-forward" size={22} color={Colors.primary} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.yearRow}>
              <TouchableOpacity onPress={() => setDraftYear((y) => y - 1)}>
                <Ionicons name="chevron-back" size={24} color={Colors.primary} />
              </TouchableOpacity>
              <Text style={styles.yearText}>{draftYear}</Text>
              <TouchableOpacity onPress={() => setDraftYear((y) => y + 1)}>
                <Ionicons name="chevron-forward" size={24} color={Colors.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.monthGrid}>
              {MONTHS.map((name, index) => {
                const selected = index === value.month && draftYear === value.year;
                return (
                  <TouchableOpacity
                    key={name}
                    style={[styles.monthChip, selected && styles.monthChipActive]}
                    onPress={() => selectMonth(index)}>
                    <Text style={[styles.monthChipText, selected && styles.monthChipTextActive]}>
                      {name.slice(0, 3)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  arrow: { padding: 8 },
  label: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6 },
  labelText: { fontSize: 16, fontWeight: '600', color: Colors.text },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 24 },
  sheet: { backgroundColor: Colors.card, borderRadius: 16, padding: 16 },
  yearRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, paddingHorizontal: 16 },
  yearText: { fontSize: 20, fontWeight: '700', color: Colors.text },
  monthGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  monthChip: {
    width: 80,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Colors.inputBg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  monthChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  monthChipText: { color: Colors.text, fontWeight: '600' },
  monthChipTextActive: { color: Colors.white },
});
