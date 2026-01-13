import React from 'react';
import { Navbar as BootstrapNavbar, Container, Nav } from 'react-bootstrap';
import './ModernNavbar.css';

/**
 * Navbar moderna e minimalista para o sistema
 */
const ModernNavbar: React.FC = () => {
  return (
    <BootstrapNavbar expand="lg" className="modern-navbar">
      <Container>
        <BootstrapNavbar.Brand href="/" className="d-flex align-items-center">
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="me-2"
          >
            <rect
              x="2"
              y="2"
              width="28"
              height="28"
              rx="8"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M8 12h16M8 16h16M8 20h16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          Gastos
        </BootstrapNavbar.Brand>
        
        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
        
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            <Nav.Link href="/persons" className="nav-link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="9" r="2" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 3.87 3.87v2" />
              </svg>
              Pessoas
            </Nav.Link>
            
            <Nav.Link href="/categories" className="nav-link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 9h18M9 21V9" />
              </svg>
              Categorias
            </Nav.Link>
            
            <Nav.Link href="/transactions" className="nav-link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0-3.5 3.5v1a3.5 3.5 0 0 0 3.5 3.5h1" />
                <path d="M17 11h-7a3.5 3.5 0 0 0-3.5 3.5v1a3.5 3.5 0 0 0 3.5 3.5h1" />
              </svg>
              Transações
            </Nav.Link>
            
            <Nav.Link href="/reports" className="nav-link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3v18h18" />
                <path d="M7 12h10M7 16h10" />
              </svg>
              Relatórios
            </Nav.Link>
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
};

export default ModernNavbar;
