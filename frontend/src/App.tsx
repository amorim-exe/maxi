import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/modern.css';

import ModernNavbar from './components/Shared/ModernNavbar';
import ModernPersonList from './components/Persons/ModernPersonList';
import ModernCategoryList from './components/Categories/ModernCategoryList';
import TransactionList from './components/Transactions/TransactionList';
import Reports from './components/Reports/Reports';

function App() {
  return (
    <Router>
      <div className="App">
        <ModernNavbar />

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
