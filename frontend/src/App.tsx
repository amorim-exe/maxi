import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/modern.css';

// Import dos componentes
import ModernNavbar from './components/Shared/ModernNavbar';
import ModernPersonList from './components/Persons/ModernPersonList';
import ModernCategoryList from './components/Categories/ModernCategoryList';
import TransactionList from './components/Transactions/TransactionList';
import Reports from './components/Reports/Reports';

/**
 * Componente principal da aplicação com design moderno e minimalista
 * Configura o roteamento e a estrutura básica da interface
 */
function App() {
  return (
    <Router>
      <div className="App">
        {/* Navbar moderna e minimalista */}
        <ModernNavbar />

        {/* Conteúdo principal da aplicação */}
        <Container className="main-container">
          <Routes>
            <Route path="/" element={<ModernPersonList />} />
            <Route path="/persons" element={<ModernPersonList />} />
            <Route path="/categories" element={<ModernCategoryList />} />
            <Route path="/transactions" element={<TransactionList />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </Container>
      </div>
    </Router>
  );
}

export default App;
