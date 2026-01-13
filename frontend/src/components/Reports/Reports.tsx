import React, { useState, useEffect } from 'react';
import { Button, Table, Alert, Tabs, Tab } from 'react-bootstrap';
import { PersonReport, CategoryReport } from '../../types';
import { reportsService } from '../../services/api';

/**
 * Componente para visualização de relatórios financeiros
 * Exibe totais por pessoa e por categoria com resumos gerais
 */
const Reports: React.FC = () => {
  const [personReport, setPersonReport] = useState<PersonReport | null>(null);
  const [categoryReport, setCategoryReport] = useState<CategoryReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'persons' | 'categories'>('persons');

  // Carregar dados ao montar o componente
  useEffect(() => {
    loadReports();
  }, []);

  /**
   * Carrega os relatórios do backend
   */
  const loadReports = async () => {
    try {
      setLoading(true);
      const [personData, categoryData] = await Promise.all([
        reportsService.getPersonReport(),
        reportsService.getCategoryReport()
      ]);
      
      setPersonReport(personData);
      setCategoryReport(categoryData);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar relatórios. Tente novamente.');
      console.error('Erro ao carregar relatórios:', err);
    } finally {
      setLoading(false);
    }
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
   * Renderiza a tabela de totais por pessoa
   */
  const renderPersonReport = () => {
    if (!personReport) return null;

    return (
      <div>
        <h4 className="mb-3">Totais por Pessoa</h4>
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Pessoa</th>
              <th>Idade</th>
              <th>Total Receitas</th>
              <th>Total Despesas</th>
              <th>Saldo</th>
              <th>Transações</th>
            </tr>
          </thead>
          <tbody>
            {personReport.personTotals.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center">
                  Nenhuma pessoa encontrada.
                </td>
              </tr>
            ) : (
              personReport.personTotals.map(person => (
                <tr key={person.personId}>
                  <td>{person.personName}</td>
                  <td>{person.personAge}</td>
                  <td className="text-success">{formatCurrency(person.totalIncome)}</td>
                  <td className="text-danger">{formatCurrency(person.totalExpense)}</td>
                  <td className={`font-weight-bold ${person.balance >= 0 ? 'text-success' : 'text-danger'}`}>
                    {formatCurrency(person.balance)}
                  </td>
                  <td>{person.transactionCount}</td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot className="table-dark">
            <tr>
              <th colSpan={2}>Total Geral</th>
              <th className="text-success">{formatCurrency(personReport.generalSummary.totalIncome)}</th>
              <th className="text-danger">{formatCurrency(personReport.generalSummary.totalExpense)}</th>
              <th className={`font-weight-bold ${personReport.generalSummary.totalBalance >= 0 ? 'text-success' : 'text-danger'}`}>
                {formatCurrency(personReport.generalSummary.totalBalance)}
              </th>
              <th>{personReport.generalSummary.totalTransactions}</th>
            </tr>
          </tfoot>
        </Table>

        {/* Resumo Geral */}
        <div className="row mt-4">
          <div className="col-md-12">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Resumo Geral do Sistema</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-3">
                    <div className="text-center">
                      <h6 className="text-muted">Total de Pessoas</h6>
                      <h4 className="text-primary">{personReport.generalSummary.totalPersons}</h4>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="text-center">
                      <h6 className="text-muted">Total de Transações</h6>
                      <h4 className="text-info">{personReport.generalSummary.totalTransactions}</h4>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="text-center">
                      <h6 className="text-muted">Total de Receitas</h6>
                      <h4 className="text-success">{formatCurrency(personReport.generalSummary.totalIncome)}</h4>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="text-center">
                      <h6 className="text-muted">Total de Despesas</h6>
                      <h4 className="text-danger">{formatCurrency(personReport.generalSummary.totalExpense)}</h4>
                    </div>
                  </div>
                </div>
                <hr />
                <div className="text-center">
                  <h6 className="text-muted">Saldo Líquido Geral</h6>
                  <h3 className={`font-weight-bold ${personReport.generalSummary.totalBalance >= 0 ? 'text-success' : 'text-danger'}`}>
                    {formatCurrency(personReport.generalSummary.totalBalance)}
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  /**
   * Renderiza a tabela de totais por categoria
   */
  const renderCategoryReport = () => {
    if (!categoryReport) return null;

    return (
      <div>
        <h4 className="mb-3">Totais por Categoria</h4>
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Categoria</th>
              <th>Finalidade</th>
              <th>Total Receitas</th>
              <th>Total Despesas</th>
              <th>Saldo</th>
              <th>Transações</th>
              <th>Pessoas</th>
            </tr>
          </thead>
          <tbody>
            {categoryReport.categoryTotals.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center">
                  Nenhuma categoria encontrada.
                </td>
              </tr>
            ) : (
              categoryReport.categoryTotals.map(category => (
                <tr key={category.categoryId}>
                  <td>{category.categoryDescription}</td>
                  <td>
                    <span className={`badge bg-${
                      category.categoryPurpose === 'Expense' ? 'danger' :
                      category.categoryPurpose === 'Income' ? 'success' : 'primary'
                    }`}>
                      {category.categoryPurpose === 'Expense' ? 'Despesa' :
                       category.categoryPurpose === 'Income' ? 'Receita' : 'Ambas'}
                    </span>
                  </td>
                  <td className="text-success">{formatCurrency(category.totalIncome)}</td>
                  <td className="text-danger">{formatCurrency(category.totalExpense)}</td>
                  <td className={`font-weight-bold ${category.balance >= 0 ? 'text-success' : 'text-danger'}`}>
                    {formatCurrency(category.balance)}
                  </td>
                  <td>{category.transactionCount}</td>
                  <td>
                    {category.persons.length > 0 ? (
                      <small>
                        {category.persons.map(p => p.name).join(', ')}
                      </small>
                    ) : (
                      <span className="text-muted">Nenhuma</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot className="table-dark">
            <tr>
              <th colSpan={2}>Total Geral</th>
              <th className="text-success">{formatCurrency(categoryReport.generalSummary.totalIncome)}</th>
              <th className="text-danger">{formatCurrency(categoryReport.generalSummary.totalExpense)}</th>
              <th className={`font-weight-bold ${categoryReport.generalSummary.totalBalance >= 0 ? 'text-success' : 'text-danger'}`}>
                {formatCurrency(categoryReport.generalSummary.totalBalance)}
              </th>
              <th>{categoryReport.generalSummary.totalTransactions}</th>
              <th>{categoryReport.generalSummary.totalCategories} categorias</th>
            </tr>
          </tfoot>
        </Table>

        {/* Resumo Geral por Categoria */}
        <div className="row mt-4">
          <div className="col-md-12">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Resumo Geral por Categoria</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-4">
                    <div className="text-center">
                      <h6 className="text-muted">Total de Categorias</h6>
                      <h4 className="text-primary">{categoryReport.generalSummary.totalCategories}</h4>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="text-center">
                      <h6 className="text-muted">Total de Transações</h6>
                      <h4 className="text-info">{categoryReport.generalSummary.totalTransactions}</h4>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="text-center">
                      <h6 className="text-muted">Saldo Líquido Geral</h6>
                      <h4 className={`font-weight-bold ${categoryReport.generalSummary.totalBalance >= 0 ? 'text-success' : 'text-danger'}`}>
                        {formatCurrency(categoryReport.generalSummary.totalBalance)}
                      </h4>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Relatórios Financeiros</h2>
        <Button variant="primary" onClick={loadReports}>
          Atualizar Dados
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
        <Tabs
          activeKey={activeTab}
          onSelect={(k) => setActiveTab(k as 'persons' | 'categories')}
          className="mb-3"
        >
          <Tab eventKey="persons" title="Por Pessoa">
            {renderPersonReport()}
          </Tab>
          <Tab eventKey="categories" title="Por Categoria">
            {renderCategoryReport()}
          </Tab>
        </Tabs>
      )}
    </div>
  );
};

export default Reports;
