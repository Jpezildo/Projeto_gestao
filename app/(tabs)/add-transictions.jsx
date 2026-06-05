import { useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TransactionForm } from '@/components/transaction-form';
import { Colors } from '@/constants/colors';
import { useFinance } from '@/context/finance-context';

export default function AddTransactionScreen() {
  const { addTransaction } = useFinance();
  const router = useRouter();

  const handleSubmit = (data) => {
    addTransaction(data);
    Alert.alert('Pronto!', 'Transação adicionada com sucesso.');
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Nova transação</Text>
        <Text style={styles.subtitle}>Registre uma receita ou despesa</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* key força um formulário limpo a cada vez que a aba é montada */}
        <TransactionForm submitLabel="Adicionar" onSubmit={handleSubmit} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  title: { fontSize: 22, fontWeight: '800', color: Colors.text },
  subtitle: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  content: { padding: 16 },
});
