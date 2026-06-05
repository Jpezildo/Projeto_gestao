import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { DEFAULT_CATEGORIES } from '@/constants/categories';
import { ChartPalette } from '@/constants/colors';
import { useAuth } from '@/context/auth-context';

const FinanceContext = createContext(null);

const txKey = (username) => `@gestao_financeira/tx/${username}`;
const catKey = (username) => `@gestao_financeira/cats/${username}`;

export function FinanceProvider({ children }) {
  const { user } = useAuth();
  const username = user?.username ?? null;

  const [transactions, setTransactions] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // Carrega os dados do usuário autenticado (cada usuário tem os seus dados).
  useEffect(() => {
    if (!username) {
      setTransactions([]);
      setCustomCategories([]);
      setLoaded(false);
      return;
    }
    let active = true;
    (async () => {
      try {
        const [txRaw, catRaw] = await Promise.all([
          AsyncStorage.getItem(txKey(username)),
          AsyncStorage.getItem(catKey(username)),
        ]);
        if (!active) return;
        setTransactions(txRaw ? JSON.parse(txRaw) : []);
        setCustomCategories(catRaw ? JSON.parse(catRaw) : []);
      } catch (e) {
        console.warn('Falha ao carregar dados financeiros', e);
      } finally {
        if (active) setLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [username]);

  const persistTx = async (next) => {
    setTransactions(next);
    if (username) await AsyncStorage.setItem(txKey(username), JSON.stringify(next));
  };

  const persistCats = async (next) => {
    setCustomCategories(next);
    if (username) await AsyncStorage.setItem(catKey(username), JSON.stringify(next));
  };

  const addTransaction = (data) => {
    const tx = { id: Date.now().toString(), ...data };
    return persistTx([tx, ...transactions]);
  };

  const updateTransaction = (id, data) => {
    const next = transactions.map((t) => (t.id === id ? { ...t, ...data } : t));
    return persistTx(next);
  };

  const deleteTransaction = (id) => {
    return persistTx(transactions.filter((t) => t.id !== id));
  };

  const categories = useMemo(
    () => [...DEFAULT_CATEGORIES, ...customCategories],
    [customCategories],
  );

  const addCategory = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return { ok: false, error: 'Informe um nome para a categoria.' };
    const exists = categories.some(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase(),
    );
    if (exists) return { ok: false, error: 'Esta categoria já existe.' };
    const color = ChartPalette[categories.length % ChartPalette.length];
    const newCat = {
      id: `cat-custom-${Date.now()}`,
      name: trimmed,
      icon: 'pricetag',
      color,
      fixed: false,
    };
    persistCats([...customCategories, newCat]);
    return { ok: true, category: newCat };
  };

  // Remove uma categoria customizada (as fixas não podem ser removidas).
  const deleteCategory = (id) => {
    return persistCats(customCategories.filter((c) => c.id !== id));
  };

  const getCategory = (name) =>
    categories.find((c) => c.name === name) ?? {
      name: name || 'Sem categoria',
      icon: 'help-circle',
      color: '#94A3B8',
    };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        categories,
        customCategories,
        loaded,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addCategory,
        deleteCategory,
        getCategory,
      }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance deve ser usado dentro de FinanceProvider');
  return ctx;
}
