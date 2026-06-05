import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors } from '@/constants/colors';
import { formatCurrency, formatDate } from '@/utils/format';

// Card de uma transação na lista. O toque longo dispara onLongPress (abre o
// modal de Editar/Excluir).
export function TransactionItem({ transaction, category, onLongPress }) {
  const isIncome = transaction.type === 'income';
  const sign = isIncome ? '+' : '-';
  const amountColor = isIncome ? Colors.income : Colors.expense;

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.7}
      onLongPress={() => onLongPress(transaction)}
      delayLongPress={300}>
      <View style={[styles.iconWrap, { backgroundColor: category.color + '22' }]}>
        <Ionicons name={category.icon} size={22} color={category.color} />
      </View>
      <View style={styles.info}>
        <Text style={styles.description} numberOfLines={1}>
          {transaction.description}
        </Text>
        <Text style={styles.meta}>
          {category.name} • {formatDate(transaction.date)}
        </Text>
      </View>
      <Text style={[styles.amount, { color: amountColor }]}>
        {sign} {formatCurrency(transaction.amount)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  description: { fontSize: 16, fontWeight: '600', color: Colors.text },
  meta: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  amount: { fontSize: 16, fontWeight: '700' },
});
