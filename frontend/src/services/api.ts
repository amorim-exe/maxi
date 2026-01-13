import axios from 'axios';
import {
  Person,
  Category,
  Transaction,
  TransactionType,
  CategoryPurpose,
  PersonForm,
  CategoryForm,
  TransactionForm,
  PersonDto,
  CategoryDto,
  TransactionDto,
  GeneralSummary,
  PersonTotals,
  CategoryReport,
  PersonReport
} from '../types';

// Configuração base do Axios para comunicação com a API
const api = axios.create({
  baseURL: 'http://localhost:5113/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptador para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Serviço de Pessoas
export const personsService = {
  /**
   * Obtém todas as pessoas cadastradas
   */
  getAll: async (): Promise<Person[]> => {
    const response = await api.get<Person[]>('/persons');
    return response.data;
  },

  /**
   * Obtém uma pessoa específica pelo ID
   */
  getById: async (id: number): Promise<Person> => {
    const response = await api.get<Person>(`/persons/${id}`);
    return response.data;
  },

  /**
   * Cria uma nova pessoa
   */
  create: async (person: PersonForm): Promise<Person> => {
    const response = await api.post<Person>('/persons', person);
    return response.data;
  },

  /**
   * Atualiza uma pessoa existente
   */
  update: async (id: number, person: PersonForm): Promise<void> => {
    await api.put(`/persons/${id}`, { ...person, id });
  },

  /**
   * Exclui uma pessoa
   */
  delete: async (id: number): Promise<void> => {
    await api.delete(`/persons/${id}`);
  },
};

// Serviço de Categorias
export const categoriesService = {
  /**
   * Obtém todas as categorias cadastradas
   */
  getAll: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>('/categories');
    return response.data;
  },

  /**
   * Obtém uma categoria específica pelo ID
   */
  getById: async (id: number): Promise<Category> => {
    const response = await api.get<Category>(`/categories/${id}`);
    return response.data;
  },

  /**
   * Cria uma nova categoria
   */
  create: async (category: CategoryForm): Promise<Category> => {
    const response = await api.post<Category>('/categories', category);
    return response.data;
  },

  /**
   * Atualiza uma categoria existente
   */
  update: async (id: number, category: CategoryForm): Promise<void> => {
    await api.put(`/categories/${id}`, { ...category, id });
  },

  /**
   * Exclui uma categoria
   */
  delete: async (id: number): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },
};

// Serviço de Transações
export const transactionsService = {
  /**
   * Obtém todas as transações cadastradas
   */
  getAll: async (): Promise<TransactionDto[]> => {
    const response = await api.get<TransactionDto[]>('/transactions');
    return response.data;
  },

  /**
   * Obtém uma transação específica pelo ID
   */
  getById: async (id: number): Promise<TransactionDto> => {
    const response = await api.get<TransactionDto>(`/transactions/${id}`);
    return response.data;
  },

  /**
   * Cria uma nova transação
   */
  create: async (transaction: TransactionForm): Promise<Transaction> => {
    const response = await api.post<Transaction>('/transactions', transaction);
    return response.data;
  },

  /**
   * Atualiza uma transação existente
   */
  update: async (id: number, transaction: TransactionForm): Promise<void> => {
    await api.put(`/transactions/${id}`, { ...transaction, id });
  },

  /**
   * Exclui uma transação
   */
  delete: async (id: number): Promise<void> => {
    await api.delete(`/transactions/${id}`);
  },

  /**
   * Obtém transações de uma pessoa específica
   */
  getByPerson: async (personId: number): Promise<Transaction[]> => {
    const response = await api.get<Transaction[]>(`/transactions/person/${personId}`);
    return response.data;
  },

  /**
   * Obtém transações de uma categoria específica
   */
  getByCategory: async (categoryId: number): Promise<Transaction[]> => {
    const response = await api.get<Transaction[]>(`/transactions/category/${categoryId}`);
    return response.data;
  },
};

// Serviço de Relatórios
export const reportsService = {
  /**
   * Obtém relatório completo de totais por pessoa
   */
  getPersonReport: async (): Promise<PersonReport> => {
    const response = await api.get<PersonReport>('/reports/persons');
    return response.data;
  },

  /**
   * Obtém relatório completo de totais por categoria
   */
  getCategoryReport: async (): Promise<CategoryReport> => {
    const response = await api.get<CategoryReport>('/reports/categories');
    return response.data;
  },

  /**
   * Obtém resumo geral do sistema
   */
  getGeneralSummary: async (): Promise<GeneralSummary> => {
    const response = await api.get<GeneralSummary>('/reports/summary');
    return response.data;
  },

  /**
   * Obtém totais de uma pessoa específica
   */
  getPersonTotals: async (personId: number): Promise<PersonTotals> => {
    const response = await api.get<PersonTotals>(`/reports/persons/${personId}`);
    return response.data;
  },
};

export default api;
