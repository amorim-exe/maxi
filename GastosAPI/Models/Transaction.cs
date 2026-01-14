using System.Text.Json.Serialization;
using GastosAPI.Models;

namespace GastosAPI.Models
{
    public class Transaction
    {
        public int Id { get; set; }
        public string Description { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public TransactionType Type { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public int PersonId { get; set; }
        public int CategoryId { get; set; }
        
        [JsonIgnore]
        public Person? Person { get; set; }
        
        [JsonIgnore]
        public Category? Category { get; set; }
    }
}
