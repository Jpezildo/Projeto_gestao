import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';

const USERS_KEY = '@gestao_financeira/users';
const CURRENT_KEY = '@gestao_financeira/current_user';

// Conta padrão criada na primeira execução para permitir o acesso imediato.
const DEFAULT_USERS = [
  { name: 'Administrador', username: 'admin', password: '1234' },
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState(DEFAULT_USERS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const storedUsers = await AsyncStorage.getItem(USERS_KEY);
        if (storedUsers) {
          setUsers(JSON.parse(storedUsers));
        } else {
          await AsyncStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
        }
        const current = await AsyncStorage.getItem(CURRENT_KEY);
        if (current) setUser(JSON.parse(current));
      } catch (e) {
        console.warn('Falha ao carregar autenticação', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persistUsers = async (next) => {
    setUsers(next);
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(next));
  };

  // Valida as credenciais. Retorna { ok, error }.
  const login = async (username, password) => {
    const u = username.trim().toLowerCase();
    if (!u || !password) {
      return { ok: false, error: 'Preencha usuário e senha.' };
    }
    const found = users.find((x) => x.username.toLowerCase() === u);
    if (!found || found.password !== password) {
      return { ok: false, error: 'Usuário ou senha inválidos.' };
    }
    const session = { name: found.name, username: found.username };
    setUser(session);
    await AsyncStorage.setItem(CURRENT_KEY, JSON.stringify(session));
    return { ok: true };
  };

  // Cadastra um novo usuário e já realiza o login.
  const register = async ({ name, username, password }) => {
    const trimmedName = name.trim();
    const u = username.trim().toLowerCase();
    if (!trimmedName || !u || !password) {
      return { ok: false, error: 'Preencha todos os campos.' };
    }
    if (password.length < 4) {
      return { ok: false, error: 'A senha deve ter ao menos 4 caracteres.' };
    }
    if (users.some((x) => x.username.toLowerCase() === u)) {
      return { ok: false, error: 'Este usuário já existe.' };
    }
    const newUser = { name: trimmedName, username: u, password };
    await persistUsers([...users, newUser]);
    const session = { name: trimmedName, username: u };
    setUser(session);
    await AsyncStorage.setItem(CURRENT_KEY, JSON.stringify(session));
    return { ok: true };
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem(CURRENT_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
