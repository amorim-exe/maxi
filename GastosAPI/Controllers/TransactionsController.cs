using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GastosAPI.Data;
using GastosAPI.Models;

namespace GastosAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TransactionsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TransactionsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<TransactionDto>>> GetTransactions()
        {
            var transactions = await _context.Transactions
                .Include(t => t.Person)
                .Include(t => t.Category)
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();

            var transactionDtos = transactions.Select(t => new TransactionDto
            {
                Id = t.Id,
                Description = t.Description,
                Amount = t.Amount,
                Type = t.Type,
                CreatedAt = t.CreatedAt,
                PersonId = t.PersonId,
                Person = new PersonDto
                {
                    Id = t.Person.Id,
                    Name = t.Person.Name,
                    Age = t.Person.Age
                },
                CategoryId = t.CategoryId,
                Category = new CategoryDto
                {
                    Id = t.Category.Id,
                    Description = t.Category.Description,
                    Purpose = t.Category.Purpose
                }
            }).ToList();

            return Ok(transactionDtos);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<TransactionDto>> GetTransaction(int id)
        {
            var transaction = await _context.Transactions
                .Include(t => t.Person)
                .Include(t => t.Category)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (transaction == null)
            {
                return NotFound($"Transação com ID {id} não encontrada.");
            }

            var transactionDto = new TransactionDto
            {
                Id = transaction.Id,
                Description = transaction.Description,
                Amount = transaction.Amount,
                Type = transaction.Type,
                CreatedAt = transaction.CreatedAt,
                PersonId = transaction.PersonId,
                Person = new PersonDto
                {
                    Id = transaction.Person.Id,
                    Name = transaction.Person.Name,
                    Age = transaction.Person.Age
                },
                CategoryId = transaction.CategoryId,
                Category = new CategoryDto
                {
                    Id = transaction.Category.Id,
                    Description = transaction.Category.Description,
                    Purpose = transaction.Category.Purpose
                }
            };

            return Ok(transactionDto);
        }

        [HttpPost]
        public async Task<ActionResult<Transaction>> CreateTransaction(CreateTransactionDto transactionDto)
        {
            if (string.IsNullOrWhiteSpace(transactionDto.Description))
            {
                return BadRequest("A descrição da transação é obrigatória.");
            }

            if (transactionDto.Description.Length > 500)
            {
                return BadRequest("A descrição da transação não pode ter mais de 500 caracteres.");
            }

            if (transactionDto.Amount <= 0)
            {
                return BadRequest("O valor da transação deve ser um número positivo.");
            }

            var person = await _context.Persons.FindAsync(transactionDto.PersonId);
            if (person == null)
            {
                return BadRequest($"Pessoa com ID {transactionDto.PersonId} não encontrada.");
            }

            var category = await _context.Categories.FindAsync(transactionDto.CategoryId);
            if (category == null)
            {
                return BadRequest($"Categoria com ID {transactionDto.CategoryId} não encontrada.");
            }

            if (person.Age < 18 && transactionDto.Type == TransactionType.Income)
            {
                return BadRequest("Menores de 18 anos só podem registrar despesas.");
            }

            if (!IsCategoryCompatible(transactionDto.Type, category.Purpose))
            {
                return BadRequest($"A categoria '{category.Description}' não pode ser usada para transações do tipo '{transactionDto.Type}'.");
            }

            try
            {
                var transaction = new Transaction
                {
                    Description = transactionDto.Description,
                    Amount = transactionDto.Amount,
                    Type = transactionDto.Type,
                    PersonId = transactionDto.PersonId,
                    CategoryId = transactionDto.CategoryId,
                    CreatedAt = DateTime.Now
                };

                _context.Transactions.Add(transaction);
                await _context.SaveChangesAsync();

                await _context.Entry(transaction).Reference(t => t.Person).LoadAsync();
                await _context.Entry(transaction).Reference(t => t.Category).LoadAsync();

                return CreatedAtAction(nameof(GetTransaction), new { id = transaction.Id }, transaction);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao criar transação: {ex.Message}");
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTransaction(int id, UpdateTransactionDto transactionDto)
        {
            if (string.IsNullOrWhiteSpace(transactionDto.Description))
            {
                return BadRequest("A descrição da transação é obrigatória.");
            }

            if (transactionDto.Description.Length > 500)
            {
                return BadRequest("A descrição da transação não pode ter mais de 500 caracteres.");
            }

            if (transactionDto.Amount <= 0)
            {
                return BadRequest("O valor da transação deve ser um número positivo.");
            }

            var transaction = await _context.Transactions.FindAsync(id);
            if (transaction == null)
            {
                return NotFound($"Transação com ID {id} não encontrada.");
            }

            var person = await _context.Persons.FindAsync(transactionDto.PersonId);
            if (person == null)
            {
                return BadRequest($"Pessoa com ID {transactionDto.PersonId} não encontrada.");
            }

            var category = await _context.Categories.FindAsync(transactionDto.CategoryId);
            if (category == null)
            {
                return BadRequest($"Categoria com ID {transactionDto.CategoryId} não encontrada.");
            }

            if (person.Age < 18 && transactionDto.Type == TransactionType.Income)
            {
                return BadRequest("Menores de 18 anos só podem registrar despesas.");
            }

            if (!IsCategoryCompatible(transactionDto.Type, category.Purpose))
            {
                return BadRequest($"A categoria '{category.Description}' não pode ser usada para transações do tipo '{transactionDto.Type}'.");
            }

            try
            {
                transaction.Description = transactionDto.Description;
                transaction.Amount = transactionDto.Amount;
                transaction.Type = transactionDto.Type;
                transaction.PersonId = transactionDto.PersonId;
                transaction.CategoryId = transactionDto.CategoryId;

                _context.Entry(transaction).State = EntityState.Modified;
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!TransactionExists(id))
                {
                    return NotFound($"Transação com ID {id} não encontrada.");
                }
                else
                {
                    throw;
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao atualizar transação: {ex.Message}");
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTransaction(int id)
        {
            var transaction = await _context.Transactions.FindAsync(id);
            if (transaction == null)
            {
                return NotFound($"Transação com ID {id} não encontrada.");
            }

            try
            {
                _context.Transactions.Remove(transaction);
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao excluir transação: {ex.Message}");
            }
        }

        /// <param name="personId">Identificador único da pessoa.</param>
        /// <returns>Retorna uma lista de transações da pessoa especificada.</returns>
        [HttpGet("person/{personId}")]
        public async Task<ActionResult<IEnumerable<Transaction>>> GetTransactionsByPerson(int personId)
        {
            var person = await _context.Persons.FindAsync(personId);
            if (person == null)
            {
                return NotFound($"Pessoa com ID {personId} não encontrada.");
            }

            var transactions = await _context.Transactions
                .Where(t => t.PersonId == personId)
                .Include(t => t.Category)
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();

            return Ok(transactions);
        }

        /// <summary>
        /// Lista todas as transações de uma categoria específica.
        /// </summary>
        /// <param name="categoryId">Identificador único da categoria.</param>
        /// <returns>Retorna uma lista de transações da categoria especificada.</returns>
        [HttpGet("category/{categoryId}")]
        public async Task<ActionResult<IEnumerable<Transaction>>> GetTransactionsByCategory(int categoryId)
        {
            var category = await _context.Categories.FindAsync(categoryId);
            if (category == null)
            {
                return NotFound($"Categoria com ID {categoryId} não encontrada.");
            }

            var transactions = await _context.Transactions
                .Where(t => t.CategoryId == categoryId)
                .Include(t => t.Person)
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();

            return Ok(transactions);
        }

        /// <summary>
        /// Verifica se uma transação existe no sistema.
        /// </summary>
        /// <param name="id">Identificador único da transação.</param>
        /// <returns>Retorna true se a transação existir, false caso contrário.</returns>
        private bool TransactionExists(int id)
        {
            return _context.Transactions.Any(e => e.Id == id);
        }

        /// <summary>
        /// Verifica se uma categoria é compatível com um tipo de transação.
        /// Implementa a regra de negócio de restrição de categorias.
        /// </summary>
        /// <param name="transactionType">Tipo da transação (despesa/receita).</param>
        /// <param name="categoryPurpose">Finalidade da categoria.</param>
        /// <returns>Retorna true se for compatível, false caso contrário.</returns>
        private bool IsCategoryCompatible(TransactionType transactionType, CategoryPurpose categoryPurpose)
        {
            return categoryPurpose switch
            {
                CategoryPurpose.Both => true, // Ambas aceitam qualquer tipo
                CategoryPurpose.Expense => transactionType == TransactionType.Expense,
                CategoryPurpose.Income => transactionType == TransactionType.Income,
                _ => false
            };
        }
    }
}
