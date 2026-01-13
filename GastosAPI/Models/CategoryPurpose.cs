namespace GastosAPI.Models
{
    /// <summary>
    /// Enum que representa os tipos de finalidade que uma categoria pode ter.
    /// Define se a categoria pode ser usada para despesas, receitas ou ambos.
    /// </summary>
    public enum CategoryPurpose
    {
        /// <summary>
        /// Categoria pode ser usada apenas para despesas.
        /// </summary>
        Expense = 1,

        /// <summary>
        /// Categoria pode ser usada apenas para receitas.
        /// </summary>
        Income = 2,

        /// <summary>
        /// Categoria pode ser usada tanto para despesas quanto para receitas.
        /// </summary>
        Both = 3
    }
}
