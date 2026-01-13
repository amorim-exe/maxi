using System.Text.Json.Serialization;
using GastosAPI.Models;

namespace GastosAPI.Models
{
    /// <summary>
    /// Representa uma pessoa no sistema de controle de gastos.
    /// Contém informações básicas como identificador único, nome e idade.
    /// </summary>
    public class Person
    {
        /// <summary>
        /// Identificador único da pessoa, gerado automaticamente pelo banco de dados.
        /// </summary>
        public int Id { get; set; }

        /// <summary>
        /// Nome da pessoa. Campo obrigatório para identificação.
        /// </summary>
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Idade da pessoa. Deve ser um número inteiro positivo.
        /// Usado para validar regras de negócio (menores de 18 anos só podem ter despesas).
        /// </summary>
        public int Age { get; set; }

        /// <summary>
        /// Coleção de transações associadas a esta pessoa.
        /// Configurada para exclusão em cascata - ao deletar uma pessoa, todas as suas transações são removidas.
        /// Ignorada na serialização para evitar ciclo de referência.
        /// </summary>
        [JsonIgnore]
        public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
    }
}
