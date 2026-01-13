namespace GastosAPI.Models
{
    /// <summary>
    /// Enum que representa os tipos de transação financeira.
    /// Define se a transação representa uma entrada ou saída de dinheiro.
    /// </summary>
    public enum TransactionType
    {
        /// <summary>
        /// Transação do tipo despesa (saída de dinheiro).
        /// </summary>
        Expense = 1,

        /// <summary>
        /// Transação do tipo receita (entrada de dinheiro).
        /// </summary>
        Income = 2
    }
}
