// Enum que representa os tipos de transação financeira
export enum TransactionType {
  Expense = 1,
  Income = 2
}

// Enum que representa as finalidades das categorias
export enum CategoryPurpose {
  Expense = 1,
  Income = 2,
  Both = 3
}

// Interface para representar uma Pessoa
export interface Person {
  id: number;
  name: string;
  age: number;
  transactions?: Transaction[];
}

// Interface para representar uma Categoria
export interface Category {
  id: number;
  description: string;
  purpose: CategoryPurpose;
  transactions?: Transaction[];
}

// Interface para representar uma Transação
export interface Transaction {
  id: number;
  description: string;
  amount: number;
  type: TransactionType;
  createdAt: string;
  personId: number;
  person?: Person;
  categoryId: number;
  category?: Category;
}

// Interface para representar os totais de uma pessoa (relatórios)
export interface PersonTotals {
  personId: number;
  personName: string;
  personAge: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
}

// Interface para representar o resumo geral
export interface GeneralSummary {
  totalIncome: number;
  totalExpense: number;
  totalBalance: number;
  totalPersons: number;
  totalTransactions: number;
  totalCategories?: number; // Campo opcional para relatório por categoria
}

// Interface para representar o relatório completo por pessoa
export interface PersonReport {
  personTotals: PersonTotals[];
  generalSummary: GeneralSummary;
}

// Interface para representar os totais por categoria
export interface CategoryTotals {
  categoryId: number;
  categoryDescription: string;
  categoryPurpose: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
  persons: Array<{ id: number; name: string }>;
}

// Interface para representar o relatório completo por categoria
export interface CategoryReport {
  categoryTotals: CategoryTotals[];
  generalSummary: GeneralSummary;
}

// Interfaces para formulários (criação/edição)
export interface PersonForm {
  name: string;
  age: number;
}

export interface CategoryForm {
  description: string;
  purpose: CategoryPurpose;
}

export interface TransactionForm {
  description: string;
  amount: number;
  type: TransactionType;
  personId: number;
  categoryId: number;
}

// Interfaces DTO para respostas da API
export interface PersonDto {
  id: number;
  name: string;
  age: number;
}

export interface CategoryDto {
  id: number;
  description: string;
  purpose: CategoryPurpose;
}

export interface TransactionDto {
  id: number;
  description: string;
  amount: number;
  type: TransactionType;
  createdAt: string;
  personId: number;
  person: PersonDto;
  categoryId: number;
  category: CategoryDto;
}
