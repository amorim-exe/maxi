using System.Text.Json.Serialization;
using GastosAPI.Models;

namespace GastosAPI.Models
{
    /// <summary>
    /// Representa uma categoria no sistema de controle de gastos.
    /// Usada para classificar transações financeiras.
    /// </summary>
    public class Category
    {
        /// <summary>
        /// Identificador único da categoria, gerado automaticamente pelo banco de dados.
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Descrição da categoria. Campo obrigatório para identificação.
        /// Ex: "Alimentação", "Salário", "Transporte", etc.
        /// </summary>
        public string Description { get; set; } = string.Empty;

        /// <summary>
        /// Finalidade da categoria - define se pode ser usada para despesas, receitas ou ambas.
        /// Usado para validar regras de negócio na criação de transações.
        /// </summary>
        public CategoryPurpose Purpose { get; set; }

        /// <summary>
        /// Coleção de transações que utilizam esta categoria.
        /// Ignorada na serialização para evitar ciclo de referência.
        /// </summary>
        [JsonIgnore]
        public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
    }
}
