using System.Text.Json.Serialization;
using GastosAPI.Models;

namespace GastosAPI.Models
{
    /// <summary>
    /// Representa uma transação financeira no sistema de controle de gastos.
    /// Registra movimentações de dinheiro (receitas e despesas) associadas a pessoas e categorias.
    /// </summary>
    public class Transaction
    {
        /// <summary>
        /// Identificador único da transação, gerado automaticamente pelo banco de dados.
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Descrição detalhada da transação. Campo obrigatório para identificação.
        /// Ex: "Compra no supermercado", "Salário do mês", "Conta de luz", etc.
        /// </summary>
        public string Description { get; set; } = string.Empty;

        /// <summary>
        /// Valor monetário da transação. Deve ser um número decimal positivo.
        /// Representa o valor da movimentação financeira.
        /// </summary>
        public decimal Amount { get; set; }

        /// <summary>
        /// Tipo da transação - define se é uma despesa ou receita.
        /// Usado para validar regras de negócio e cálculos de totais.
        /// </summary>
        public TransactionType Type { get; set; }

        /// <summary>
        /// Data de registro da transação. Gerada automaticamente na criação.
        /// Usada para ordenação e relatórios por período.
        /// </summary>
        public DateTime CreatedAt { get; set; } = DateTime.Now;

        /// <summary>
        /// Identificador da pessoa associada a esta transação.
        /// Chave estrangeira para a tabela Persons.
        /// </summary>
        public int PersonId { get; set; }

        /// <summary>
        /// Referência para a pessoa associada a esta transação.
        /// Navegação do Entity Framework para acessar dados da pessoa.
        /// Ignorada na serialização para evitar ciclo de referência.
        /// </summary>
        [JsonIgnore]
        public Person Person { get; set; } = null!;

        /// <summary>
        /// Identificador da categoria associada a esta transação.
        /// Chave estrangeira para a tabela Categories.
        /// </summary>
        public int CategoryId { get; set; }

        /// <summary>
        /// Referência para a categoria associada a esta transação.
        /// Navegação do Entity Framework para acessar dados da categoria.
        /// Ignorada na serialização para evitar ciclo de referência.
        /// </summary>
        [JsonIgnore]
        public Category Category { get; set; } = null!;
    }
}
