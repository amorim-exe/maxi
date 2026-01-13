namespace GastosAPI.Models
{
    /// <summary>
    /// DTO para resposta de transações com dados completos de pessoa e categoria.
    /// Usado para evitar ciclos de referência na serialização JSON.
    /// </summary>
    public class TransactionDto
    {
        /// <summary>
        /// Identificador único da transação.
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Descrição detalhada da transação.
        /// </summary>
        public string Description { get; set; } = string.Empty;

        /// <summary>
        /// Valor monetário da transação.
        /// </summary>
        public decimal Amount { get; set; }

        /// <summary>
        /// Tipo da transação.
        /// </summary>
        public TransactionType Type { get; set; }

        /// <summary>
        /// Data de registro da transação.
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// Identificador da pessoa associada.
        /// </summary>
        public int PersonId { get; set; }

        /// <summary>
        /// Dados da pessoa associada.
        /// </summary>
        public PersonDto Person { get; set; } = null!;

        /// <summary>
        /// Identificador da categoria associada.
        /// </summary>
        public int CategoryId { get; set; }

        /// <summary>
        /// Dados da categoria associada.
        /// </summary>
        public CategoryDto Category { get; set; } = null!;
    }

    /// <summary>
    /// DTO para resposta de pessoas com dados básicos.
    /// </summary>
    public class PersonDto
    {
        /// <summary>
        /// Identificador único da pessoa.
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Nome da pessoa.
        /// </summary>
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Idade da pessoa.
        /// </summary>
        public int Age { get; set; }
    }

    /// <summary>
    /// DTO para resposta de categorias com dados básicos.
    /// </summary>
    public class CategoryDto
    {
        /// <summary>
        /// Identificador único da categoria.
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Descrição da categoria.
        /// </summary>
        public string Description { get; set; } = string.Empty;

        /// <summary>
        /// Finalidade da categoria.
        /// </summary>
        public CategoryPurpose Purpose { get; set; }
    }
}
