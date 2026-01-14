using System.Text.Json.Serialization;
using GastosAPI.Models;

namespace GastosAPI.Models
{
    public class Category
    {
        public int Id { get; set; }
        public string Description { get; set; } = string.Empty;
        public CategoryPurpose Purpose { get; set; }
        
        [JsonIgnore]
        public List<Transaction> Transactions { get; set; } = new();
    }
}
