import React, { useState, useEffect } from 'react';
import { Button, Form, Modal, Table, Alert } from 'react-bootstrap';
import { Category, CategoryForm, CategoryPurpose } from '../../types';
import { categoriesService } from '../../services/api';
import './ModernCategoryList.css';

/**
 * Componente moderno para gerenciamento de categorias
 * Design minimalista com cards e visualização por finalidade
 */
const ModernCategoryList: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState<CategoryForm>({ description: '', purpose: CategoryPurpose.Both });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Carregar categorias ao montar o componente
  useEffect(() => {
    loadCategories();
  }, []);

  /**
   * Carrega todas as categorias do backend
   */
  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await categoriesService.getAll();
      setCategories(data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar categorias. Tente novamente.');
      console.error('Erro ao carregar categorias:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Abre o modal para criar ou editar uma categoria
   */
  const handleShowModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setFormData({ description: category.description, purpose: category.purpose });
    } else {
      setEditingCategory(null);
      setFormData({ description: '', purpose: CategoryPurpose.Both });
    }
    setShowModal(true);
    setError(null);
  };

  /**
   * Fecha o modal
   */
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCategory(null);
    setFormData({ description: '', purpose: CategoryPurpose.Both });
  };

  /**
   * Manipula a mudança nos campos do formulário
   */
  const handleInputChange = (e: React.ChangeEvent<any>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'purpose' ? parseInt(value) as CategoryPurpose : value
    }));
  };

  /**
   * Salva uma categoria (cria ou atualiza)
   */
  const handleSave = async () => {
    try {
      // Validações básicas
      if (!formData.description.trim()) {
        setError('A descrição é obrigatória.');
        return;
      }

      if (formData.description.length > 200) {
        setError('A descrição não pode ter mais de 200 caracteres.');
        return;
      }

      if (editingCategory) {
        // Atualizar categoria existente
        await categoriesService.update(editingCategory.id, formData);
      } else {
        // Criar nova categoria
        await categoriesService.create(formData);
      }

      handleCloseModal();
      loadCategories();
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar categoria. Tente novamente.');
      console.error('Erro ao salvar categoria:', err);
    }
  };

  /**
   * Exclui uma categoria
   */
  const handleDelete = async (category: Category) => {
    if (window.confirm(`Tem certeza que deseja excluir a categoria "${category.description}"?`)) {
      try {
        await categoriesService.delete(category.id);
        loadCategories();
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Erro ao excluir categoria. Tente novamente.');
        console.error('Erro ao excluir categoria:', err);
      }
    }
  };

  /**
   * Retorna a descrição da finalidade da categoria
   */
  const getPurposeDescription = (purpose: CategoryPurpose): string => {
    switch (purpose) {
      case CategoryPurpose.Expense:
        return 'Despesa';
      case CategoryPurpose.Income:
        return 'Receita';
      case CategoryPurpose.Both:
        return 'Ambas';
      default:
        return 'Desconhecido';
    }
  };

  /**
   * Retorna o ícone e cor da finalidade
   */
  const getPurposeStyle = (purpose: CategoryPurpose) => {
    switch (purpose) {
      case CategoryPurpose.Expense:
        return { icon: '💸', color: '#ef4444', bg: '#fef2f2' };
      case CategoryPurpose.Income:
        return { icon: '💰', color: '#10b981', bg: '#ecfdf5' };
      case CategoryPurpose.Both:
        return { icon: '🔄', color: '#6366f1', bg: '#eff6ff' };
      default:
        return { icon: '❓', color: '#6b7280', bg: '#f9fafb' };
    }
  };

  /**
   * Agrupa categorias por finalidade
   */
  const groupCategoriesByPurpose = () => {
    const grouped = {
      expense: categories.filter(c => c.purpose === CategoryPurpose.Expense),
      income: categories.filter(c => c.purpose === CategoryPurpose.Income),
      both: categories.filter(c => c.purpose === CategoryPurpose.Both)
    };
    return grouped;
  };

  const groupedCategories = groupCategoriesByPurpose();

  return (
    <div className="modern-category-list">
      {/* Header da página */}
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="page-title">Categorias</h1>
            <p className="page-subtitle">Organize suas transações por categorias</p>
          </div>
          <Button 
            className="btn-primary-modern btn-modern"
            onClick={() => handleShowModal()}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Nova Categoria
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="danger" className="alert-modern" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-modern"></div>
          <p className="mt-3 text-secondary">Carregando categorias...</p>
        </div>
      ) : (
        <>
          {categories.length === 0 ? (
            <div className="empty-state text-center py-5">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-secondary mb-3">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 9h18M9 21V9" />
              </svg>
              <h3 className="text-secondary">Nenhuma categoria cadastrada</h3>
              <p className="text-secondary">Comece adicionando categorias para organizar suas transações</p>
              <Button 
                className="btn-primary-modern btn-modern mt-3"
                onClick={() => handleShowModal()}
              >
                Adicionar Primeira Categoria
              </Button>
            </div>
          ) : (
            <div className="category-sections">
              {/* Seção de Despesas */}
              {groupedCategories.expense.length > 0 && (
                <div className="category-section">
                  <div className="section-header">
                    <span className="section-icon">💸</span>
                    <h3 className="section-title">Despesas</h3>
                    <span className="section-count">{groupedCategories.expense.length} categorias</span>
                  </div>
                  <div className="category-grid">
                    {groupedCategories.expense.map(category => (
                      <div key={category.id} className="category-card modern-card" style={{ borderLeft: `4px solid #ef4444` }}>
                        <div className="category-header">
                          <h4 className="category-name">{category.description}</h4>
                          <span className="category-badge badge-modern bg-danger-modern">
                            Despesa
                          </span>
                        </div>
                        <div className="category-stats">
                          <p className="transaction-count">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0-3.5 3.5v1a3.5 3.5 0 0 0 3.5 3.5h1" />
                              <path d="M17 11h-7a3.5 3.5 0 0 0-3.5 3.5v1a3.5 3.5 0 0 0 3.5 3.5h1" />
                            </svg>
                            {category.transactions?.length || 0} transações
                          </p>
                        </div>
                        <div className="category-actions">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="btn-outline-modern btn-modern me-2"
                            onClick={() => handleShowModal(category)}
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
                            onClick={() => handleDelete(category)}
                            disabled={(category.transactions?.length || 0) > 0}
                            title={(category.transactions?.length || 0) > 0 ? "Não é possível excluir categoria com transações associadas" : ""}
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
                </div>
              )}

              {/* Seção de Receitas */}
              {groupedCategories.income.length > 0 && (
                <div className="category-section">
                  <div className="section-header">
                    <span className="section-icon">💰</span>
                    <h3 className="section-title">Receitas</h3>
                    <span className="section-count">{groupedCategories.income.length} categorias</span>
                  </div>
                  <div className="category-grid">
                    {groupedCategories.income.map(category => (
                      <div key={category.id} className="category-card modern-card" style={{ borderLeft: `4px solid #10b981` }}>
                        <div className="category-header">
                          <h4 className="category-name">{category.description}</h4>
                          <span className="category-badge badge-modern bg-success-modern">
                            Receita
                          </span>
                        </div>
                        <div className="category-stats">
                          <p className="transaction-count">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0-3.5 3.5v1a3.5 3.5 0 0 0 3.5 3.5h1" />
                              <path d="M17 11h-7a3.5 3.5 0 0 0-3.5 3.5v1a3.5 3.5 0 0 0 3.5 3.5h1" />
                            </svg>
                            {category.transactions?.length || 0} transações
                          </p>
                        </div>
                        <div className="category-actions">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="btn-outline-modern btn-modern me-2"
                            onClick={() => handleShowModal(category)}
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
                            onClick={() => handleDelete(category)}
                            disabled={(category.transactions?.length || 0) > 0}
                            title={(category.transactions?.length || 0) > 0 ? "Não é possível excluir categoria com transações associadas" : ""}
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
                </div>
              )}

              {/* Seção Ambas */}
              {groupedCategories.both.length > 0 && (
                <div className="category-section">
                  <div className="section-header">
                    <span className="section-icon">🔄</span>
                    <h3 className="section-title">Ambas</h3>
                    <span className="section-count">{groupedCategories.both.length} categorias</span>
                  </div>
                  <div className="category-grid">
                    {groupedCategories.both.map(category => (
                      <div key={category.id} className="category-card modern-card" style={{ borderLeft: `4px solid #6366f1` }}>
                        <div className="category-header">
                          <h4 className="category-name">{category.description}</h4>
                          <span className="category-badge badge-modern bg-secondary-modern">
                            Ambas
                          </span>
                        </div>
                        <div className="category-stats">
                          <p className="transaction-count">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0-3.5 3.5v1a3.5 3.5 0 0 0 3.5 3.5h1" />
                              <path d="M17 11h-7a3.5 3.5 0 0 0-3.5 3.5v1a3.5 3.5 0 0 0 3.5 3.5h1" />
                            </svg>
                            {category.transactions?.length || 0} transações
                          </p>
                        </div>
                        <div className="category-actions">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="btn-outline-modern btn-modern me-2"
                            onClick={() => handleShowModal(category)}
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
                            onClick={() => handleDelete(category)}
                            disabled={(category.transactions?.length || 0) > 0}
                            title={(category.transactions?.length || 0) > 0 ? "Não é possível excluir categoria com transações associadas" : ""}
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
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Modal para criar/editar categoria */}
      <Modal show={showModal} onHide={handleCloseModal} centered className="modern-modal">
        <Modal.Header className="modal-header-modern">
          <Modal.Title>
            {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-modern">
          <Form>
            <Form.Group className="mb-4">
              <Form.Label className="form-label-modern">Descrição *</Form.Label>
              <Form.Control
                type="text"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Digite a descrição da categoria"
                maxLength={200}
                className="form-control-modern"
              />
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Label className="form-label-modern">Finalidade *</Form.Label>
              <Form.Select
                name="purpose"
                value={formData.purpose}
                onChange={handleInputChange}
                className="form-control-modern"
              >
                <option value={CategoryPurpose.Expense}>Despesa</option>
                <option value={CategoryPurpose.Income}>Receita</option>
                <option value={CategoryPurpose.Both}>Ambas</option>
              </Form.Select>
              <Form.Text className="text-muted mt-2">
                <small>
                  💸 <strong>Despesa:</strong> apenas para transações de despesa<br/>
                  💰 <strong>Receita:</strong> apenas para transações de receita<br/>
                  🔄 <strong>Ambas:</strong> pode ser usada para qualquer tipo de transação
                </small>
              </Form.Text>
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
          >
            {editingCategory ? 'Atualizar' : 'Salvar'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ModernCategoryList;
