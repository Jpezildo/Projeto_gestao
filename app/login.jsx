import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/auth-context';

export default function LoginScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  const handleSubmit = async () => {
    setError('');
    setSubmitting(true);
    const result = isRegister
      ? await register({ name, username, password })
      : await login(username, password);
    setSubmitting(false);
    if (!result.ok) setError(result.error);
  };

  const toggleMode = () => {
    setError('');
    setMode(isRegister ? 'login' : 'register');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.logoWrap}>
            <Ionicons name="wallet" size={56} color={Colors.primary} />
            <Text style={styles.title}>Gestão Financeira</Text>
            <Text style={styles.subtitle}>
              {isRegister ? 'Crie sua conta para começar' : 'Acesse sua conta para continuar'}
            </Text>
          </View>

          <View style={styles.card}>
            {isRegister && (
              <>
                <Text style={styles.label}>Nome completo</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Seu nome"
                  placeholderTextColor={Colors.textMuted}
                  value={name}
                  onChangeText={setName}
                />
              </>
            )}

            <Text style={styles.label}>Usuário</Text>
            <TextInput
              style={styles.input}
              placeholder="usuário"
              placeholderTextColor={Colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              value={username}
              onChangeText={setUsername}
            />

            <Text style={styles.label}>Senha</Text>
            <TextInput
              style={styles.input}
              placeholder="••••"
              placeholderTextColor={Colors.textMuted}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={Colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={[styles.button, submitting && { opacity: 0.6 }]}
              onPress={handleSubmit}
              disabled={submitting}>
              <Text style={styles.buttonText}>
                {isRegister ? 'Cadastrar e entrar' : 'Entrar'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.switch} onPress={toggleMode}>
              <Text style={styles.switchText}>
                {isRegister ? 'Já tem conta? ' : 'Não tem conta? '}
                <Text style={styles.switchLink}>{isRegister ? 'Entrar' : 'Cadastre-se'}</Text>
              </Text>
            </TouchableOpacity>

            {!isRegister && (
              <Text style={styles.hint}>Conta de demonstração: admin / 1234</Text>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logoWrap: { alignItems: 'center', marginBottom: 28 },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text, marginTop: 12 },
  subtitle: { fontSize: 15, color: Colors.textMuted, marginTop: 4 },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  label: { fontSize: 14, fontWeight: '600', color: Colors.textMuted, marginTop: 12, marginBottom: 4 },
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
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
  },
  errorText: { color: Colors.danger, flex: 1, fontSize: 13 },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  switch: { alignItems: 'center', marginTop: 16 },
  switchText: { color: Colors.textMuted },
  switchLink: { color: Colors.primary, fontWeight: '700' },
  hint: { textAlign: 'center', color: Colors.textMuted, fontSize: 12, marginTop: 16 },
});
