# Sistema de Controle de Gastos Residenciais

Um sistema completo para controle de gastos residenciais desenvolvido com backend em C#/.NET e frontend em React/TypeScript.

## 🏗️ Arquitetura

### Backend (C#/.NET)
- **Framework**: ASP.NET Core 10.0
- **Banco de Dados**: SQLite com Entity Framework Core
- **Arquitetura**: API RESTful com controllers separados por domínio
- **Persistência**: Dados mantidos após reinicialização (arquivo `gastos.db`)

### Frontend (React/TypeScript)
- **Framework**: React 18 com TypeScript
- **UI Library**: React Bootstrap
- **HTTP Client**: Axios
- **Roteamento**: React Router

## 📋 Funcionalidades Implementadas

### ✅ Cadastro de Pessoas
- **Criação**: Adicionar novas pessoas com nome e idade
- **Listagem**: Visualizar todas as pessoas cadastradas
- **Edição**: Atualizar dados de pessoas existentes
- **Exclusão**: Remover pessoas (cascade delete nas transações)
- **Validações**: Nome obrigatório, idade positiva, máximo 120 anos

### ✅ Cadastro de Categorias
- **Criação**: Adicionar novas categorias com descrição e finalidade
- **Listagem**: Visualizar todas as categorias cadastradas
- **Edição**: Atualizar dados de categorias existentes
- **Exclusão**: Remover categorias (apenas se não houver transações associadas)
- **Finalidades**: Despesa, Receita ou Ambas
- **Validações**: Descrição obrigatória, máximo 200 caracteres, duplicidade

### ✅ Cadastro de Transações
- **Criação**: Adicionar novas transações com descrição, valor, tipo, pessoa e categoria
- **Listagem**: Visualizar todas as transações com dados completos
- **Edição**: Atualizar dados de transações existentes
- **Exclusão**: Remover transações individuais
- **Validações**: Descrição obrigatória, valor positivo, compatibilidade de categoria

### ✅ Regras de Negócio Implementadas
- **Menores de Idade**: Pessoas com menos de 18 anos só podem registrar despesas
- **Compatibilidade de Categorias**: 
  - Categorias "Despesa" só aceitam transações de despesa
  - Categorias "Receita" só aceitam transações de receita
  - Categorias "Ambas" aceitam qualquer tipo de transação
- **Exclusão em Cascata**: Ao excluir uma pessoa, todas as suas transações são removidas
- **Proteção de Categorias**: Não permite excluir categorias com transações associadas

### ✅ Consulta de Totais por Pessoa
- **Relatório Detalhado**: Lista todas as pessoas com totais individuais
- **Cálculos Automáticos**: Total de receitas, despesas e saldo por pessoa
- **Resumo Geral**: Totais acumulados de todas as pessoas
- **Interface Intuitiva**: Tabela formatada com valores monetários

### ✅ Consulta de Totais por Categoria (Opcional)
- **Relatório Completo**: Lista todas as categorias com totais
- **Visualização por Finalidade**: Indica o propósito de cada categoria
- **Pessoas Associadas**: Mostra quais pessoas usaram cada categoria
- **Resumo Geral**: Totais acumulados por categoria

## 🚀 Como Executar

### Pré-requisitos
- .NET 10.0 SDK
- Node.js 18+ e npm
- Visual Studio Code ou similar

### Executando o Backend
```bash
cd GastosAPI
dotnet run
```
O backend estará disponível em: `https://localhost:5113`

### Executando o Frontend
```bash
cd frontend
npm install
npm start
```
O frontend estará disponível em: `http://localhost:3000`

## 📁 Estrutura do Projeto

```
gastos/
├── GastosAPI/                    # Backend C#/.NET
│   ├── Controllers/              # API Controllers
│   │   ├── PersonsController.cs
│   │   ├── CategoriesController.cs
│   │   ├── TransactionsController.cs
│   │   └── ReportsController.cs
│   ├── Data/                    # Entity Framework
│   │   └── ApplicationDbContext.cs
│   ├── Models/                  # Domain Models
│   │   ├── Person.cs
│   │   ├── Category.cs
│   │   ├── Transaction.cs
│   │   └── Enums...
│   └── appsettings.json         # Configuração
└── frontend/                    # Frontend React/TypeScript
    ├── src/
    │   ├── components/          # Componentes React
    │   │   ├── Persons/
    │   │   ├── Categories/
    │   │   ├── Transactions/
    │   │   └── Reports/
    │   ├── services/           # API Services
    │   │   └── api.ts
    │   ├── types/              # TypeScript Interfaces
    │   │   └── index.ts
    │   └── App.tsx            # Componente Principal
    └── package.json
```

## 🎯 Destaques da Implementação

### Qualidade do Código
- **Documentação Completa**: Todos os métodos e classes possuem XML comments
- **Type Safety**: TypeScript no frontend, interfaces fortemente tipadas
- **Validações Robustas**: Validações no backend e frontend
- **Tratamento de Erros**: Mensagens claras e interceptadores HTTP

### Boas Práticas
- **SOLID**: Controllers com responsabilidades únicas
- **DRY**: Serviços reutilizáveis no frontend
- **Clean Code**: Nomenclatura clara e organização lógica
- **Error Handling**: Try-catch com mensagens informativas

### Experiência do Usuário
- **Interface Responsiva**: Bootstrap para design adaptável
- **Feedback Visual**: Spinners de carregamento e alerts de erro
- **Navegação Intuitiva**: Menu principal com acesso rápido
- **Formulários Validados**: Validações em tempo real

## 📊 Dados Iniciais

O sistema é inicializado com categorias padrão:
- **Despesas**: Alimentação, Transporte, Moradia, Saúde, Educação, Lazer
- **Receitas**: Salário, Investimentos
- **Ambas**: Outros

## 🔧 Tecnologias Utilizadas

### Backend
- **C# 10**: Linguagem principal
- **ASP.NET Core**: Framework web
- **Entity Framework Core**: ORM para acesso a dados
- **SQLite**: Banco de dados leve e persistente
- **Swagger/OpenAPI**: Documentação da API

### Frontend
- **React 18**: Biblioteca de componentes
- **TypeScript**: Tipagem estática
- **React Bootstrap**: Componentes UI
- **Axios**: Cliente HTTP
- **React Router**: Roteamento

## 🎉 Conclusão

Sistema completo e funcional que atende a todos os requisitos especificados:
- ✅ Separação clara entre backend e frontend
- ✅ Tecnologias obrigatórias implementadas
- ✅ Todas as funcionalidades requeridas
- ✅ Regras de negócio implementadas
- ✅ Persistência de dados
- ✅ Documentação e comentários explicativos
- ✅ Interface intuitiva e responsiva

O sistema está pronto para uso e pode ser facilmente extendido com novas funcionalidades.
