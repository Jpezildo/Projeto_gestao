import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { CategoryPicker } from '@/components/category-picker';
import { Colors } from '@/constants/colors';
import { formatDate, parseDateInput } from '@/utils/format';

// Formulário reutilizado tanto para adicionar quanto para editar uma transação.
export function TransactionForm({ initial, submitLabel, onSubmit }) {
  const [type, setType] = useState(initial?.type ?? 'expense');
  const [amount, setAmount] = useState(
    initial ? String(initial.amount).replace('.', ',') : '',
  );
  const [description, setDescription] = useState(initial?.description ?? '');
  const [category, setCategory] = useState(initial?.category ?? null);
  const [dateText, setDateText] = useState(
    initial ? formatDate(initial.date) : formatDate(new Date().toISOString()),
  );

  const handleSubmit = () => {
    const normalized = amount.replace(/\./g, '').replace(',', '.');
    const value = Number(normalized);
    if (!normalized || Number.isNaN(value) || value <= 0) {
      Alert.alert('Atenção', 'Informe um valor válido maior que zero.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Atenção', 'Informe uma descrição.');
      return;
    }
    if (!category) {
      Alert.alert('Atenção', 'Selecione uma categoria.');
      return;
    }
    const iso = parseDateInput(dateText);
    if (!iso) {
      Alert.alert('Atenção', 'Informe uma data válida no formato DD/MM/AAAA.');
      return;
    }
    onSubmit({
      type,
      amount: value,
      description: description.trim(),
      category,
      date: iso,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.typeRow}>
        <TouchableOpacity
          style={[styles.typeBtn, type === 'expense' && styles.typeExpenseActive]}
          onPress={() => setType('expense')}>
          <Text style={[styles.typeText, type === 'expense' && styles.typeTextActive]}>Despesa</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeBtn, type === 'income' && styles.typeIncomeActive]}
          onPress={() => setType('income')}>
          <Text style={[styles.typeText, type === 'income' && styles.typeTextActive]}>Receita</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Valor (R$)</Text>
      <TextInput
        style={styles.input}
        placeholder="0,00"
        placeholderTextColor={Colors.textMuted}
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />

      <Text style={styles.label}>Descrição</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex.: Mercado, Salário..."
        placeholderTextColor={Colors.textMuted}
        value={description}
        onChangeText={setDescription}
      />

      <Text style={styles.label}>Data</Text>
      <TextInput
        style={styles.input}
        placeholder="DD/MM/AAAA"
        placeholderTextColor={Colors.textMuted}
        keyboardType="numbers-and-punctuation"
        value={dateText}
        onChangeText={setDateText}
      />

      <Text style={styles.label}>Categoria</Text>
      <CategoryPicker selected={category} onSelect={setCategory} />

      <TouchableOpacity style={styles.submit} onPress={handleSubmit}>
        <Text style={styles.submitText}>{submitLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  typeRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  typeBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: Colors.inputBg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  typeExpenseActive: { backgroundColor: Colors.expense, borderColor: Colors.expense },
  typeIncomeActive: { backgroundColor: Colors.income, borderColor: Colors.income },
  typeText: { fontWeight: '700', color: Colors.text },
  typeTextActive: { color: Colors.white },
  label: { fontSize: 14, fontWeight: '600', color: Colors.textMuted, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.inputBg,
  },
  submit: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  submitText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
});
