import React, { useState, useEffect } from 'react';
import { Button, Form, Modal, Table, Alert } from 'react-bootstrap';
import { Transaction, TransactionForm, TransactionType, Person, Category } from '../../types';
import { transactionsService, personsService, categoriesService } from '../../services/api';
import './ModernTransactionList.css';

/**
 * Componente moderno para gerenciamento de transações
 * Design minimalista com cards e visualização aprimorada
 */
const ModernTransactionList: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [persons, setPersons] = useState<Person[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [formData, setFormData] = useState<TransactionForm>({
    description: '',
    amount: 0,
    type: TransactionType.Expense,
    personId: 0,
    categoryId: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Carregar dados ao montar o componente
  useEffect(() => {
    loadData();
  }, []);

  /**
   * Carrega todos os dados necessários
   */
  const loadData = async () => {
    try {
      setLoading(true);
      const [transactionsData, personsData, categoriesData] = await Promise.all([
        transactionsService.getAll(),
        personsService.getAll(),
        categoriesService.getAll()
      ]);
      
      setTransactions(transactionsData);
      setPersons(personsData);
      setCategories(categoriesData);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar dados. Tente novamente.');
      console.error('Erro ao carregar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Abre o modal para criar ou editar uma transação
   */
  const handleShowModal = (transaction?: Transaction) => {
    if (transaction) {
      setEditingTransaction(transaction);
      setFormData({
        description: transaction.description,
        amount: transaction.amount,
        type: transaction.type,
        personId: transaction.personId,
        categoryId: transaction.categoryId
      });
    } else {
      setEditingTransaction(null);
      setFormData({
        description: '',
        amount: 0,
        type: TransactionType.Expense,
        personId: 0,
        categoryId: 0
      });
    }
    setShowModal(true);
    setError(null);
  };

  /**
   * Fecha o modal
   */
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTransaction(null);
    setFormData({
      description: '',
      amount: 0,
      type: TransactionType.Expense,
      personId: 0,
      categoryId: 0
    });
  };

  /**
   * Manipula a mudança nos campos do formulário
   */
  const handleInputChange = (e: React.ChangeEvent<any>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'type' ? parseInt(value) as TransactionType :
              name === 'personId' || name === 'categoryId' ? parseInt(value) || 0 :
              name === 'amount' ? parseFloat(value) || 0 :
              value
    }));
  };

  /**
   * Salva uma transação (cria ou atualiza)
   */
  const handleSave = async () => {
    try {
      // Validações básicas
      if (!formData.description.trim()) {
        setError('A descrição é obrigatória.');
        return;
      }

      if (formData.description.length > 500) {
        setError('A descrição não pode ter mais de 500 caracteres.');
        return;
      }

      if (formData.amount <= 0) {
        setError('O valor deve ser um número positivo.');
        return;
      }

      if (formData.personId <= 0) {
        setError('Selecione uma pessoa.');
        return;
      }

      if (formData.categoryId <= 0) {
        setError('Selecione uma categoria.');
        return;
      }

      // Validação de regra de negócio: menores de 18 anos só podem ter despesas
      const selectedPerson = persons.find(p => p.id === formData.personId);
      if (selectedPerson && selectedPerson.age < 18 && formData.type === TransactionType.Income) {
        setError('Menores de 18 anos só podem registrar despesas.');
        return;
      }

      // Validação de regra de negócio: compatibilidade entre tipo e categoria
      const selectedCategory = categories.find(c => c.id === formData.categoryId);
      if (selectedCategory && !isCategoryCompatible(formData.type, selectedCategory.purpose)) {
        setError(`A categoria "${selectedCategory.description}" não pode ser usada para transações do tipo "${formData.type === TransactionType.Income ? 'Receita' : 'Despesa'}".`);
        return;
      }

      if (editingTransaction) {
        // Atualizar transação existente
        await transactionsService.update(editingTransaction.id, formData);
      } else {
        // Criar nova transação
        await transactionsService.create(formData);
      }

      handleCloseModal();
      loadData();
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar transação. Tente novamente.');
      console.error('Erro ao salvar transação:', err);
    }
  };

  /**
   * Exclui uma transação
   */
  const handleDelete = async (transaction: Transaction) => {
    if (window.confirm(`Tem certeza que deseja excluir a transação "${transaction.description}"?`)) {
      try {
        await transactionsService.delete(transaction.id);
        loadData();
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Erro ao excluir transação. Tente novamente.');
        console.error('Erro ao excluir transação:', err);
      }
    }
  };

  /**
   * Verifica se uma categoria é compatível com um tipo de transação
   */
  const isCategoryCompatible = (transactionType: TransactionType, categoryPurpose: number): boolean => {
    switch (categoryPurpose) {
      case 1: // Expense
        return transactionType === TransactionType.Expense;
      case 2: // Income
        return transactionType === TransactionType.Income;
      case 3: // Both
        return true;
      default:
        return false;
    }
  };

  /**
   * Retorna a descrição do tipo da transação
   */
  const getTypeDescription = (type: TransactionType): string => {
    return type === TransactionType.Income ? 'Receita' : 'Despesa';
  };

  /**
   * Formata valor monetário
   */
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  /**
   * Formata data
   */
  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  /**
   * Filtra categorias compatíveis com o tipo selecionado
   */
  const getCompatibleCategories = () => {
    return categories.filter(category => 
      isCategoryCompatible(formData.type, category.purpose)
    );
  };

  /**
   * Agrupa transações por tipo
   */
  const groupTransactionsByType = () => {
    const income = transactions.filter(t => t.type === TransactionType.Income);
    const expense = transactions.filter(t => t.type === TransactionType.Expense);
    
    return {
      income,
      expense,
      totalIncome: income.reduce((sum, t) => sum + t.amount, 0),
      totalExpense: expense.reduce((sum, t) => sum + t.amount, 0)
    };
  };

  const groupedTransactions = groupTransactionsByType();

  return (
    <div className="modern-transaction-list">
      {/* Header da página */}
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="page-title">Transações</h1>
            <p className="page-subtitle">Registre suas movimentações financeiras</p>
          </div>
          <Button 
            className="btn-primary-modern btn-modern"
            onClick={() => handleShowModal()}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0-3.5 3.5v1a3.5 3.5 0 0 0 3.5 3.5h1" />
              <path d="M17 11h-7a3.5 3.5 0 0 0-3.5 3.5v1a3.5 3.5 0 0 0 3.5 3.5h1" />
            </svg>
            Nova Transação
          </Button>
        </div>
      </div>

      {/* Resumo Rápido */}
      {transactions.length > 0 && (
        <div className="summary-cards">
          <div className="summary-card income-card">
            <div className="summary-icon">💰</div>
            <div className="summary-content">
              <h3>Receitas</h3>
              <p className="summary-amount text-success-modern">{formatCurrency(groupedTransactions.totalIncome)}</p>
              <span className="summary-count">{groupedTransactions.income.length} transações</span>
            </div>
          </div>
          <div className="summary-card expense-card">
            <div className="summary-icon">💸</div>
            <div className="summary-content">
              <h3>Despesas</h3>
              <p className="summary-amount text-danger-modern">{formatCurrency(groupedTransactions.totalExpense)}</p>
              <span className="summary-count">{groupedTransactions.expense.length} transações</span>
            </div>
          </div>
          <div className="summary-card balance-card">
            <div className="summary-icon">📊</div>
            <div className="summary-content">
              <h3>Saldo</h3>
              <p className={`summary-amount ${groupedTransactions.totalIncome - groupedTransactions.totalExpense >= 0 ? 'text-success-modern' : 'text-danger-modern'}`}>
                {formatCurrency(groupedTransactions.totalIncome - groupedTransactions.totalExpense)}
              </p>
              <span className="summary-count">{transactions.length} total</span>
            </div>
          </div>
        </div>
      )}

      {error && (
        <Alert variant="danger" className="alert-modern" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-modern"></div>
          <p className="mt-3 text-secondary">Carregando transações...</p>
        </div>
      ) : (
        <>
          {transactions.length === 0 ? (
            <div className="empty-state text-center py-5">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-secondary mb-3">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0-3.5 3.5v1a3.5 3.5 0 0 0 3.5 3.5h1" />
                <path d="M17 11h-7a3.5 3.5 0 0 0-3.5 3.5v1a3.5 3.5 0 0 0 3.5 3.5h1" />
              </svg>
              <h3 className="text-secondary">Nenhuma transação cadastrada</h3>
              <p className="text-secondary">Comece adicionando suas primeiras transações</p>
              <Button 
                className="btn-primary-modern btn-modern mt-3"
                onClick={() => handleShowModal()}
              >
                Adicionar Primeira Transação
              </Button>
            </div>
          ) : (
            <div className="transaction-grid">
              {transactions.map(transaction => (
                <div key={transaction.id} className={`transaction-card modern-card ${transaction.type === TransactionType.Income ? 'income-transaction' : 'expense-transaction'}`}>
                  <div className="transaction-header">
                    <div className="transaction-type">
                      <span className="type-icon">
                        {transaction.type === TransactionType.Income ? '💰' : '💸'}
                      </span>
                      <span className="type-label">{getTypeDescription(transaction.type)}</span>
                    </div>
                    <div className="transaction-amount">
                      {formatCurrency(transaction.amount)}
                    </div>
                  </div>
                  <div className="transaction-body">
                    <h4 className="transaction-description">{transaction.description}</h4>
                    <div className="transaction-details">
                      <p className="transaction-person">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="9" r="2" />
                        </svg>
                        {transaction.person?.name || 'Pessoa não encontrada'}
                      </p>
                      <p className="transaction-category">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="3" width="18" height="18" rx="2" />
                          <path d="M3 9h18M9 21V9" />
                        </svg>
                        {transaction.category?.description || 'Categoria não encontrada'}
                      </p>
                    </div>
                    <p className="transaction-date">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      {formatDate(transaction.createdAt)}
                    </p>
                  </div>
                  <div className="transaction-actions">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="btn-outline-modern btn-modern me-2"
                      onClick={() => handleShowModal(transaction)}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-3 3" />
                      </svg>
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      className="btn-outline-modern btn-modern"
                      onClick={() => handleDelete(transaction)}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H8" />
                      </svg>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Modal para criar/editar transação */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg" centered className="modern-modal">
        <Modal.Header className="modal-header-modern">
          <Modal.Title>
            {editingTransaction ? 'Editar Transação' : 'Nova Transação'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-modern">
          <Form>
            <div className="row">
              <div className="col-md-6 mb-3">
                <Form.Label className="form-label-modern">Descrição *</Form.Label>
                <Form.Control
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Digite a descrição da transação"
                  maxLength={500}
                  className="form-control-modern"
                />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label className="form-label-modern">Valor *</Form.Label>
                <Form.Control
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  placeholder="Digite o valor"
                  min="0.01"
                  step="0.01"
                  className="form-control-modern"
                />
              </div>
            </div>
            <div className="row">
              <div className="col-md-6 mb-3">
                <Form.Label className="form-label-modern">Tipo *</Form.Label>
                <Form.Select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className="form-control-modern"
                >
                  <option value={TransactionType.Expense}>💸 Despesa</option>
                  <option value={TransactionType.Income}>💰 Receita</option>
                </Form.Select>
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label className="form-label-modern">Pessoa *</Form.Label>
                <Form.Select
                  name="personId"
                  value={formData.personId}
                  onChange={handleInputChange}
                  className="form-control-modern"
                >
                  <option value={0}>Selecione uma pessoa...</option>
                  {persons.map(person => (
                    <option key={person.id} value={person.id}>
                      {person.name} ({person.age} anos)
                    </option>
                  ))}
                </Form.Select>
              </div>
            </div>
            <Form.Group className="mb-3">
              <Form.Label className="form-label-modern">Categoria *</Form.Label>
              <Form.Select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleInputChange}
                className="form-control-modern"
                disabled={formData.type && getCompatibleCategories().length === 0}
              >
                <option value={0}>Selecione uma categoria...</option>
                {getCompatibleCategories().map(category => (
                  <option key={category.id} value={category.id}>
                    {category.description}
                  </option>
                ))}
              </Form.Select>
              {formData.type && getCompatibleCategories().length === 0 && (
                <Form.Text className="text-danger">
                  Não há categorias compatíveis com o tipo selecionado.
                </Form.Text>
              )}
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer className="modal-footer-modern">
          <Button 
            variant="secondary" 
            onClick={handleCloseModal}
            className="btn-secondary-modern btn-modern"
          >
            Cancelar
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSave}
            className="btn-primary-modern btn-modern"
            disabled={formData.type && getCompatibleCategories().length === 0}
          >
            {editingTransaction ? 'Atualizar' : 'Salvar'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ModernTransactionList;
