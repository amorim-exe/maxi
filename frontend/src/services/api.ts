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

const api = axios.create({
  baseURL: 'http://localhost:5113/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const personsService = {
  getAll: async (): Promise<Person[]> => {
    const response = await api.get<Person[]>('/persons');
    return response.data;
  },

  getById: async (id: number): Promise<Person> => {
    const response = await api.get<Person>(`/persons/${id}`);
    return response.data;
  },

  create: async (person: PersonForm): Promise<Person> => {
    const response = await api.post<Person>('/persons', person);
    return response.data;
  },

  update: async (id: number, person: PersonForm): Promise<void> => {
    await api.put(`/persons/${id}`, { ...person, id });
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/persons/${id}`);
  },
};

export const categoriesService = {
  getAll: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>('/categories');
    return response.data;
  },

  getById: async (id: number): Promise<Category> => {
    const response = await api.get<Category>(`/categories/${id}`);
    return response.data;
  },

  create: async (category: CategoryForm): Promise<Category> => {
    const response = await api.post<Category>('/categories', category);
    return response.data;
  },

  update: async (id: number, category: CategoryForm): Promise<void> => {
    await api.put(`/categories/${id}`, { ...category, id });
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },
};

export const transactionsService = {
  getAll: async (): Promise<TransactionDto[]> => {
    const response = await api.get<TransactionDto[]>('/transactions');
    return response.data;
  },

  getById: async (id: number): Promise<TransactionDto> => {
    const response = await api.get<TransactionDto>(`/transactions/${id}`);
    return response.data;
  },

  create: async (transaction: TransactionForm): Promise<Transaction> => {
    const response = await api.post<Transaction>('/transactions', transaction);
    return response.data;
  },

  update: async (id: number, transaction: TransactionForm): Promise<void> => {
    await api.put(`/transactions/${id}`, { ...transaction, id });
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/transactions/${id}`);
  },

  getByPerson: async (personId: number): Promise<Transaction[]> => {
    const response = await api.get<Transaction[]>(`/transactions/person/${personId}`);
    return response.data;
  },

  getByCategory: async (categoryId: number): Promise<Transaction[]> => {
    const response = await api.get<Transaction[]>(`/transactions/category/${categoryId}`);
    return response.data;
  },
};

export const reportsService = {
  getPersonReport: async (): Promise<PersonReport> => {
    const response = await api.get<PersonReport>('/reports/persons');
    return response.data;
  },

  getCategoryReport: async (): Promise<CategoryReport> => {
    const response = await api.get<CategoryReport>('/reports/categories');
    return response.data;
  },

  getGeneralSummary: async (): Promise<GeneralSummary> => {
    const response = await api.get<GeneralSummary>('/reports/summary');
    return response.data;
  },

  getPersonTotals: async (personId: number): Promise<PersonTotals> => {
    const response = await api.get<PersonTotals>(`/reports/persons/${personId}`);
    return response.data;
  },
};

export default api;
