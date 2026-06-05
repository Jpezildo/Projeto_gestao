import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MonthYearPicker } from '@/components/month-year-picker';
import { PieChart } from '@/components/pie-chart';
import { Colors } from '@/constants/colors';
import { useFinance } from '@/context/finance-context';
import { formatCurrency } from '@/utils/format';

export default function SummaryScreen() {
  const { transactions, getCategory } = useFinance();
  const now = new Date();
  const [filter, setFilter] = useState({ month: now.getMonth(), year: now.getFullYear() });

  const monthTx = useMemo(
    () =>
      transactions.filter((t) => {
        const d = new Date(t.date);
        return d.getMonth() === filter.month && d.getFullYear() === filter.year;
      }),
    [transactions, filter],
  );

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    monthTx.forEach((t) => {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    });
    return { income, expense, balance: income - expense };
  }, [monthTx]);

  // Agrupa as despesas por categoria para o gráfico de pizza.
  const expenseByCategory = useMemo(() => {
    const map = new Map();
    monthTx
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
      });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value, color: getCategory(name).color }))
      .sort((a, b) => b.value - a.value);
  }, [monthTx, getCategory]);

  const totalExpense = totals.expense || 1;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Resumo</Text>
        <Text style={styles.subtitle}>Visão geral do período</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <MonthYearPicker value={filter} onChange={setFilter} />

        <View style={styles.cardsRow}>
          <View style={[styles.statCard, { borderColor: Colors.income }]}>
            <Ionicons name="arrow-up-circle" size={22} color={Colors.income} />
            <Text style={styles.statLabel}>Receitas</Text>
            <Text style={[styles.statValue, { color: Colors.income }]}>{formatCurrency(totals.income)}</Text>
          </View>
          <View style={[styles.statCard, { borderColor: Colors.expense }]}>
            <Ionicons name="arrow-down-circle" size={22} color={Colors.expense} />
            <Text style={styles.statLabel}>Despesas</Text>
            <Text style={[styles.statValue, { color: Colors.expense }]}>{formatCurrency(totals.expense)}</Text>
          </View>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.statLabel}>Saldo</Text>
          <Text
            style={[styles.balanceValue, { color: totals.balance >= 0 ? Colors.income : Colors.expense }]}>
            {formatCurrency(totals.balance)}
          </Text>
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Despesas por categoria</Text>
          {expenseByCategory.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="pie-chart-outline" size={44} color={Colors.textMuted} />
              <Text style={styles.emptyText}>Sem despesas neste período.</Text>
            </View>
          ) : (
            <>
              <View style={styles.chartWrap}>
                <PieChart data={expenseByCategory} size={200} />
              </View>
              <View style={styles.legend}>
                {expenseByCategory.map((item) => (
                  <View key={item.name} style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                    <Text style={styles.legendName}>{item.name}</Text>
                    <Text style={styles.legendPct}>
                      {Math.round((item.value / totalExpense) * 100)}%
                    </Text>
                    <Text style={styles.legendValue}>{formatCurrency(item.value)}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  title: { fontSize: 22, fontWeight: '800', color: Colors.text },
  subtitle: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  cardsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    gap: 4,
  },
  statLabel: { color: Colors.textMuted, fontSize: 13 },
  statValue: { fontSize: 18, fontWeight: '800' },
  balanceCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  balanceValue: { fontSize: 26, fontWeight: '800', marginTop: 2 },
  chartCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chartTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 12 },
  chartWrap: { alignItems: 'center', marginVertical: 8 },
  legend: { marginTop: 16, gap: 10 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  legendName: { flex: 1, color: Colors.text, fontWeight: '600' },
  legendPct: { color: Colors.textMuted, width: 44, textAlign: 'right' },
  legendValue: { color: Colors.text, fontWeight: '600', width: 96, textAlign: 'right' },
  empty: { alignItems: 'center', paddingVertical: 32, gap: 12 },
  emptyText: { color: Colors.textMuted },
});
