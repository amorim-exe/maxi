import React, { useState, useEffect } from 'react';
import { Button, Form, Modal, Table, Alert } from 'react-bootstrap';
import { Category, CategoryForm, CategoryPurpose } from '../../types';
import { categoriesService } from '../../services/api';

/**
 * Componente para gerenciamento de categorias
 * Permite criar, listar, editar e excluir categorias
 */
const CategoryList: React.FC = () => {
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

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gerenciamento de Categorias</h2>
        <Button variant="primary" onClick={() => handleShowModal()}>
          Nova Categoria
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
              <th>Finalidade</th>
              <th>Transações</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center">
                  Nenhuma categoria cadastrada.
                </td>
              </tr>
            ) : (
              categories.map(category => (
                <tr key={category.id}>
                  <td>{category.id}</td>
                  <td>{category.description}</td>
                  <td>
                    <span className={`badge bg-${
                      category.purpose === CategoryPurpose.Expense ? 'danger' :
                      category.purpose === CategoryPurpose.Income ? 'success' : 'primary'
                    }`}>
                      {getPurposeDescription(category.purpose)}
                    </span>
                  </td>
                  <td>{category.transactions?.length || 0}</td>
                  <td>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="me-2"
                      onClick={() => handleShowModal(category)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDelete(category)}
                      disabled={(category.transactions?.length || 0) > 0}
                      title={(category.transactions?.length || 0) > 0 ? "Não é possível excluir categoria com transações associadas" : ""}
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

      {/* Modal para criar/editar categoria */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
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
                placeholder="Digite a descrição da categoria"
                maxLength={200}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Finalidade *</Form.Label>
              <Form.Select
                name="purpose"
                value={formData.purpose}
                onChange={handleInputChange}
              >
                <option value={CategoryPurpose.Expense}>Despesa</option>
                <option value={CategoryPurpose.Income}>Receita</option>
                <option value={CategoryPurpose.Both}>Ambas</option>
              </Form.Select>
              <Form.Text className="text-muted">
                Despesa: apenas para transações de despesa<br/>
                Receita: apenas para transações de receita<br/>
                Ambas: pode ser usada para qualquer tipo de transação
              </Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave}>
            {editingCategory ? 'Atualizar' : 'Salvar'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default CategoryList;
