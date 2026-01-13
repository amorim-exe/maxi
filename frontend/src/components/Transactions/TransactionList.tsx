import React, { useState, useEffect } from 'react';
import { Button, Form, Modal, Table, Alert } from 'react-bootstrap';
import { Transaction, TransactionForm, TransactionType, Person, Category, TransactionDto, PersonDto, CategoryDto } from '../../types';
import { transactionsService, personsService, categoriesService } from '../../services/api';

/**
 * Componente para gerenciamento de transações
 * Permite criar, listar, editar e excluir transações com validação de regras de negócio
 */
const TransactionList: React.FC = () => {
  const [transactions, setTransactions] = useState<TransactionDto[]>([]);
  const [persons, setPersons] = useState<Person[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<TransactionDto | null>(null);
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
   * Carrega todos os dados necessários (transações, pessoas e categorias)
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
  const handleShowModal = (transaction?: TransactionDto) => {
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
  const handleDelete = async (transaction: TransactionDto) => {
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
    if (!formData.type) return categories;
    
    return categories.filter(category => 
      isCategoryCompatible(formData.type, category.purpose)
    );
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gerenciamento de Transações</h2>
        <Button variant="primary" onClick={() => handleShowModal()}>
          Nova Transação
        </Button>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Carregando...</span>
          </div>
        </div>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>ID</th>
              <th>Descrição</th>
              <th>Valor</th>
              <th>Tipo</th>
              <th>Pessoa</th>
              <th>Categoria</th>
              <th>Data</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center">
                  Nenhuma transação cadastrada.
                </td>
              </tr>
            ) : (
              transactions.map(transaction => (
                <tr key={transaction.id}>
                  <td>{transaction.id}</td>
                  <td>{transaction.description}</td>
                  <td className={transaction.type === TransactionType.Income ? 'text-success' : 'text-danger'}>
                    {formatCurrency(transaction.amount)}
                  </td>
                  <td>
                    <span className={`badge bg-${
                      transaction.type === TransactionType.Income ? 'success' : 'danger'
                    }`}>
                      {getTypeDescription(transaction.type)}
                    </span>
                  </td>
                  <td>{transaction.person?.name || 'Pessoa não encontrada'}</td>
                  <td>{transaction.category?.description || 'Categoria não encontrada'}</td>
                  <td>{formatDate(transaction.createdAt)}</td>
                  <td>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="me-2"
                      onClick={() => handleShowModal(transaction)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDelete(transaction)}
                    >
                      Excluir
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}

      {/* Modal para criar/editar transação */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingTransaction ? 'Editar Transação' : 'Nova Transação'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Descrição *</Form.Label>
              <Form.Control
                type="text"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Digite a descrição da transação"
                maxLength={500}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Valor *</Form.Label>
              <Form.Control
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleInputChange}
                placeholder="Digite o valor"
                min="0.01"
                step="0.01"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Tipo *</Form.Label>
              <Form.Select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
              >
                <option value={TransactionType.Expense}>Despesa</option>
                <option value={TransactionType.Income}>Receita</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Pessoa *</Form.Label>
              <Form.Select
                name="personId"
                value={formData.personId}
                onChange={handleInputChange}
              >
                <option value={0}>Selecione uma pessoa...</option>
                {persons.map(person => (
                  <option key={person.id} value={person.id}>
                    {person.name} ({person.age} anos)
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Categoria *</Form.Label>
              <Form.Select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleInputChange}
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
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Cancelar
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSave}
            disabled={formData.type && getCompatibleCategories().length === 0}
          >
            {editingTransaction ? 'Atualizar' : 'Salvar'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default TransactionList;
