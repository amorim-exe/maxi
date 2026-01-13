import React, { useState, useEffect } from 'react';
import { Button, Form, Modal, Table, Alert } from 'react-bootstrap';
import { Person, PersonForm } from '../../types';
import { personsService } from '../../services/api';

/**
 * Componente para gerenciamento de pessoas
 * Permite criar, listar, editar e excluir pessoas
 */
const PersonList: React.FC = () => {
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
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gerenciamento de Pessoas</h2>
        <Button variant="primary" onClick={() => handleShowModal()}>
          Nova Pessoa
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
              <th>Nome</th>
              <th>Idade</th>
              <th>Transações</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {persons.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center">
                  Nenhuma pessoa cadastrada.
                </td>
              </tr>
            ) : (
              persons.map(person => (
                <tr key={person.id}>
                  <td>{person.id}</td>
                  <td>{person.name}</td>
                  <td>{person.age}</td>
                  <td>{person.transactions?.length || 0}</td>
                  <td>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="me-2"
                      onClick={() => handleShowModal(person)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDelete(person)}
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

      {/* Modal para criar/editar pessoa */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingPerson ? 'Editar Pessoa' : 'Nova Pessoa'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Nome *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Digite o nome da pessoa"
                maxLength={200}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Idade *</Form.Label>
              <Form.Control
                type="number"
                name="age"
                value={formData.age}
                onChange={handleInputChange}
                placeholder="Digite a idade"
                min="1"
                max="120"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave}>
            {editingPerson ? 'Atualizar' : 'Salvar'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default PersonList;
