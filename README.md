# 💰 Gestão Financeira (React Native + Expo)

Aplicativo de gestão financeira pessoal construído com **Expo Router** sobre o
template da disciplina de Programação para Dispositivos Móveis. Permite
registrar receitas/despesas, organizá-las por categorias e acompanhar um resumo
visual do período.

## ✨ Funcionalidades

- **Login com validação de acesso** — tela de autenticação com cadastro de novos
  usuários. Os dados de cada usuário ficam isolados.
- **Mensagem de boas-vindas** com o nome do usuário autenticado na tela principal.
- **Transações (CRUD)** — adicione receitas e despesas; **toque e segure** um
  item da lista para **editar** ou **excluir** via modal.
- **Filtro de mês/ano** nas telas de Lista e de Resumo (setas ◀ ▶ ou seleção
  direta de mês/ano).
- **Gráfico de pizza** (rosca) na aba de Resumo com a distribuição das despesas
  por categoria, incluindo legenda com percentual e valor.
- **Categorias customizadas** — além das 5 categorias fixas (Alimentação,
  Transporte, Moradia, Lazer e Salário), o usuário pode criar novas categorias
  (e remover as suas com toque longo no chip).
- **Persistência local** com `AsyncStorage` (os dados continuam após fechar o app).

## 🔑 Conta de demonstração

| Usuário | Senha |
| :------ | :---- |
| `admin` | `1234` |

Também é possível criar uma nova conta na própria tela de login.

## 🚀 Como rodar

```bash
npm install
npx expo start
```

Abra no **Expo Go**, em um emulador Android/iOS ou na web (`w`).

## 🧱 Estrutura

```
app/
  _layout.jsx              # Providers + controle de rota (login x app)
  login.jsx                # Tela de login/cadastro
  (tabs)/
    index.jsx              # Lista de transações + boas-vindas + filtro
    add-transictions.jsx   # Formulário de nova transação
    summary.jsx            # Resumo + gráfico de pizza
components/                # PieChart, MonthYearPicker, TransactionForm, etc.
context/                   # AuthProvider e FinanceProvider (AsyncStorage)
constants/                 # Cores e categorias
utils/                     # Helpers de formatação/data
```

## 🛠 Stack

- Expo SDK 54 / React Native 0.81 / React 19
- expo-router (file-based routing)
- @react-native-async-storage/async-storage
- react-native-svg (gráfico de pizza)
- @expo/vector-icons (Ionicons)
