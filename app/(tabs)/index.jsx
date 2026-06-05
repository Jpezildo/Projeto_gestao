import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MonthYearPicker } from '@/components/month-year-picker';
import { TransactionForm } from '@/components/transaction-form';
import { TransactionItem } from '@/components/transaction-item';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/auth-context';
import { useFinance } from '@/context/finance-context';
import { formatCurrency } from '@/utils/format';

export default function TransactionsScreen() {
  const { user, logout } = useAuth();
  const { transactions, getCategory, deleteTransaction, updateTransaction } = useFinance();

  const now = new Date();
  const [filter, setFilter] = useState({ month: now.getMonth(), year: now.getFullYear() });
  const [actionTx, setActionTx] = useState(null); // transação alvo do menu (toque longo)
  const [editing, setEditing] = useState(null); // transação em edição

  const filtered = useMemo(() => {
    return transactions
      .filter((t) => {
        const d = new Date(t.date);
        return d.getMonth() === filter.month && d.getFullYear() === filter.year;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, filter]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    filtered.forEach((t) => {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    });
    return { income, expense, balance: income - expense };
  }, [filtered]);

  const confirmLogout = () => {
    Alert.alert('Sair', 'Deseja encerrar a sessão?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: logout },
    ]);
  };

  const handleDelete = (tx) => {
    setActionTx(null);
    Alert.alert('Excluir', `Excluir "${tx.description}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => deleteTransaction(tx.id) },
    ]);
  };

  const handleSaveEdit = (data) => {
    updateTransaction(editing.id, data);
    setEditing(null);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.welcome}>Olá, {user?.name?.split(' ')[0] ?? 'Usuário'}! 👋</Text>
          <Text style={styles.welcomeSub}>Bem-vindo(a) de volta à sua gestão financeira</Text>
        </View>
        <TouchableOpacity onPress={confirmLogout} style={styles.logoutBtn} accessibilityLabel="Sair">
          <Ionicons name="log-out-outline" size={24} color={Colors.danger} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <MonthYearPicker value={filter} onChange={setFilter} />

            <View style={styles.balanceCard}>
              <Text style={styles.balanceLabel}>Saldo do mês</Text>
              <Text
                style={[
                  styles.balanceValue,
                  { color: totals.balance >= 0 ? Colors.income : Colors.expense },
                ]}>
                {formatCurrency(totals.balance)}
              </Text>
              <View style={styles.balanceRow}>
                <View style={styles.balanceItem}>
                  <Ionicons name="arrow-up-circle" size={18} color={Colors.income} />
                  <Text style={styles.balanceItemText}>{formatCurrency(totals.income)}</Text>
                </View>
                <View style={styles.balanceItem}>
                  <Ionicons name="arrow-down-circle" size={18} color={Colors.expense} />
                  <Text style={styles.balanceItemText}>{formatCurrency(totals.expense)}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Transações</Text>
            <Text style={styles.hint}>Toque e segure uma transação para editar ou excluir.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TransactionItem
            transaction={item}
            category={getCategory(item.category)}
            onLongPress={setActionTx}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>Nenhuma transação neste período.</Text>
          </View>
        }
      />

      {/* Menu de ações (toque longo) */}
      <Modal visible={!!actionTx} transparent animationType="fade" onRequestClose={() => setActionTx(null)}>
        <Pressable style={styles.backdrop} onPress={() => setActionTx(null)}>
          <Pressable style={styles.actionSheet} onPress={() => {}}>
            <Text style={styles.actionTitle} numberOfLines={1}>{actionTx?.description}</Text>
            <TouchableOpacity
              style={styles.actionRow}
              onPress={() => {
                setEditing(actionTx);
                setActionTx(null);
              }}>
              <Ionicons name="create-outline" size={22} color={Colors.primary} />
              <Text style={styles.actionRowText}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionRow} onPress={() => handleDelete(actionTx)}>
              <Ionicons name="trash-outline" size={22} color={Colors.danger} />
              <Text style={[styles.actionRowText, { color: Colors.danger }]}>Excluir</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Modal de edição */}
      <Modal visible={!!editing} animationType="slide" onRequestClose={() => setEditing(null)}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.editHeader}>
            <Text style={styles.editTitle}>Editar transação</Text>
            <TouchableOpacity onPress={() => setEditing(null)}>
              <Ionicons name="close" size={26} color={Colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
            {editing && (
              <TransactionForm initial={editing} submitLabel="Salvar alterações" onSubmit={handleSaveEdit} />
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  welcome: { fontSize: 22, fontWeight: '800', color: Colors.text },
  welcomeSub: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  logoutBtn: { padding: 8 },
  listContent: { paddingHorizontal: 16, paddingBottom: 32 },
  listHeader: { gap: 12, marginBottom: 12 },
  balanceCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  balanceLabel: { color: Colors.textMuted, fontSize: 14 },
  balanceValue: { fontSize: 30, fontWeight: '800', marginTop: 4 },
  balanceRow: { flexDirection: 'row', gap: 20, marginTop: 12 },
  balanceItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  balanceItemText: { color: Colors.text, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, marginTop: 4 },
  hint: { fontSize: 12, color: Colors.textMuted },
  empty: { alignItems: 'center', paddingVertical: 48, gap: 12 },
  emptyText: { color: Colors.textMuted, fontSize: 15 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  actionSheet: { backgroundColor: Colors.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, paddingBottom: 32 },
  actionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 12 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  actionRowText: { fontSize: 16, fontWeight: '600', color: Colors.text },
  editHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  editTitle: { fontSize: 18, fontWeight: '700', color: Colors.text },
});
