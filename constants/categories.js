// As cinco categorias fixas exigidas pelo template, além das quais o usuário
// pode cadastrar categorias customizadas (ver finance-context).
export const DEFAULT_CATEGORIES = [
  { id: 'cat-alimentacao', name: 'Alimentação', icon: 'fast-food', color: '#F59E0B', fixed: true },
  { id: 'cat-transporte', name: 'Transporte', icon: 'car', color: '#2563EB', fixed: true },
  { id: 'cat-moradia', name: 'Moradia', icon: 'home', color: '#7C3AED', fixed: true },
  { id: 'cat-lazer', name: 'Lazer', icon: 'game-controller', color: '#DB2777', fixed: true },
  { id: 'cat-salario', name: 'Salário', icon: 'cash', color: '#16A34A', fixed: true },
];

export const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
