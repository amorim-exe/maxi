import React, { useState, useEffect } from 'react';
import { Button, Form, Modal, Table, Alert } from 'react-bootstrap';
import { Person, PersonForm } from '../../types';
import { personsService } from '../../services/api';
import './ModernPersonList.css';

/**
 * Componente moderno para gerenciamento de pessoas
 * Design minimalista com cards e animações suaves
 */
const ModernPersonList: React.FC = () => {
  const [persons, setPersons] = useState<Person[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [formData, setFormData] = useState<PersonForm>({ name: '', age: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Carregar pessoas ao montar o componente
  useEffect(() => {
    loadPersons();
  }, []);

  /**
   * Carrega todas as pessoas do backend
   */
  const loadPersons = async () => {
    try {
      setLoading(true);
      const data = await personsService.getAll();
      setPersons(data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar pessoas. Tente novamente.');
      console.error('Erro ao carregar pessoas:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Abre o modal para criar ou editar uma pessoa
   */
  const handleShowModal = (person?: Person) => {
    if (person) {
      setEditingPerson(person);
      setFormData({ name: person.name, age: person.age });
    } else {
      setEditingPerson(null);
      setFormData({ name: '', age: 0 });
    }
    setShowModal(true);
    setError(null);
  };

  /**
   * Fecha o modal
   */
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingPerson(null);
    setFormData({ name: '', age: 0 });
  };

  /**
   * Manipula a mudança nos campos do formulário
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'age' ? parseInt(value) || 0 : value
    }));
  };

  /**
   * Salva uma pessoa (cria ou atualiza)
   */
  const handleSave = async () => {
    try {
      // Validações básicas
      if (!formData.name.trim()) {
        setError('O nome é obrigatório.');
        return;
      }

      if (formData.age <= 0) {
        setError('A idade deve ser um número positivo.');
        return;
      }

      if (formData.age > 120) {
        setError('A idade não pode ser maior que 120 anos.');
        return;
      }

      if (editingPerson) {
        // Atualizar pessoa existente
        await personsService.update(editingPerson.id, formData);
      } else {
        // Criar nova pessoa
        await personsService.create(formData);
      }

      handleCloseModal();
      loadPersons();
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao salvar pessoa. Tente novamente.');
      console.error('Erro ao salvar pessoa:', err);
    }
  };

  /**
   * Exclui uma pessoa
   */
  const handleDelete = async (person: Person) => {
    if (window.confirm(`Tem certeza que deseja excluir a pessoa "${person.name}" e todas as suas transações?`)) {
      try {
        await personsService.delete(person.id);
        loadPersons();
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Erro ao excluir pessoa. Tente novamente.');
        console.error('Erro ao excluir pessoa:', err);
      }
    }
  };

  return (
    <div className="modern-person-list">
      {/* Header da página */}
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="page-title">Pessoas</h1>
            <p className="page-subtitle">Gerencie as pessoas do sistema</p>
          </div>
          <Button 
            className="btn-primary-modern btn-modern"
            onClick={() => handleShowModal()}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Nova Pessoa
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
          <p className="mt-3 text-secondary">Carregando pessoas...</p>
        </div>
      ) : (
        <>
          {persons.length === 0 ? (
            <div className="empty-state text-center py-5">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-secondary mb-3">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="9" r="2" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 3.87 3.87v2" />
              </svg>
              <h3 className="text-secondary">Nenhuma pessoa cadastrada</h3>
              <p className="text-secondary">Comece adicionando a primeira pessoa ao sistema</p>
              <Button 
                className="btn-primary-modern btn-modern mt-3"
                onClick={() => handleShowModal()}
              >
                Adicionar Primeira Pessoa
              </Button>
            </div>
          ) : (
            <div className="person-grid">
              {persons.map(person => (
                <div key={person.id} className="person-card modern-card">
                  <div className="person-avatar">
                    <div className="avatar-circle">
                      {person.name.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div className="person-info">
                    <h3 className="person-name">{person.name}</h3>
                    <p className="person-age">{person.age} anos</p>
                    <p className="person-transactions">{person.transactions?.length || 0} transações</p>
                  </div>
                  <div className="person-actions">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="btn-outline-modern btn-modern me-2"
                      onClick={() => handleShowModal(person)}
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
                      onClick={() => handleDelete(person)}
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

      {/* Modal para criar/editar pessoa */}
      <Modal show={showModal} onHide={handleCloseModal} centered className="modern-modal">
        <Modal.Header className="modal-header-modern">
          <Modal.Title>
            {editingPerson ? 'Editar Pessoa' : 'Nova Pessoa'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-modern">
          <Form>
            <Form.Group className="mb-4">
              <Form.Label className="form-label-modern">Nome *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Digite o nome da pessoa"
                maxLength={200}
                className="form-control-modern"
              />
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Label className="form-label-modern">Idade *</Form.Label>
              <Form.Control
                type="number"
                name="age"
                value={formData.age}
                onChange={handleInputChange}
                placeholder="Digite a idade"
                min="1"
                max="120"
                className="form-control-modern"
              />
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
            {editingPerson ? 'Atualizar' : 'Salvar'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ModernPersonList;
