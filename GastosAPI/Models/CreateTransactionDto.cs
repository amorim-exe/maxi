namespace GastosAPI.Models
{
    /// <summary>
    /// DTO para criação de transações.
    /// Contém apenas os campos necessários para criar uma nova transação,
    /// sem incluir campos gerados automaticamente como ID e CreatedAt.
    /// </summary>
    public class CreateTransactionDto
    {
        /// <summary>
        /// Descrição detalhada da transação. Campo obrigatório.
        /// </summary>
        public string Description { get; set; } = string.Empty;

        /// <summary>
        /// Valor monetário da transação. Deve ser um número positivo.
        /// </summary>
        public decimal Amount { get; set; }

        /// <summary>
        /// Tipo da transação - define se é uma despesa ou receita.
        /// </summary>
        public TransactionType Type { get; set; }

        /// <summary>
        /// Identificador da pessoa associada a esta transação.
        /// </summary>
        public int PersonId { get; set; }

        /// <summary>
        /// Identificador da categoria associada a esta transação.
        /// </summary>
        public int CategoryId { get; set; }
    }
}
