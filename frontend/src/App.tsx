import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Container, Navbar, Nav } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Import dos componentes
import PersonList from './components/Persons/PersonList';
import CategoryList from './components/Categories/CategoryList';
import TransactionList from './components/Transactions/TransactionList';
import Reports from './components/Reports/Reports';

/**
 * Componente principal da aplicação
 * Configura o roteamento e a estrutura básica da interface
 */
function App() {
  return (
    <Router>
      <div className="App">
        {/* Barra de navegação principal */}
        <Navbar bg="dark" variant="dark" expand="lg" className="mb-4">
          <Container>
            <Navbar.Brand href="/">Sistema de Controle de Gastos</Navbar.Brand>
            <Navbar.Toggle aria-controls="basic-navbar-nav" />
            <Navbar.Collapse id="basic-navbar-nav">
              <Nav className="me-auto">
                <Nav.Link href="/persons">Pessoas</Nav.Link>
                <Nav.Link href="/categories">Categorias</Nav.Link>
                <Nav.Link href="/transactions">Transações</Nav.Link>
                <Nav.Link href="/reports">Relatórios</Nav.Link>
              </Nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>

        {/* Conteúdo principal da aplicação */}
        <Container>
          <Routes>
            <Route path="/" element={<PersonList />} />
            <Route path="/persons" element={<PersonList />} />
            <Route path="/categories" element={<CategoryList />} />
            <Route path="/transactions" element={<TransactionList />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </Container>
      </div>
    </Router>
  );
}

export default App;
