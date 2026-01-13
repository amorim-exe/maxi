using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GastosAPI.Data;
using GastosAPI.Models;

namespace GastosAPI.Controllers
{
    /// <summary>
    /// Controller responsável pelo gerenciamento de transações no sistema.
    /// Fornece endpoints para criação e listagem de transações com validação de regras de negócio.
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class TransactionsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        /// <summary>
        /// Construtor que injeta o contexto do banco de dados.
        /// </summary>
        /// <param name="context">Contexto do Entity Framework para acesso aos dados.</param>
        public TransactionsController(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Lista todas as transações cadastradas no sistema.
        /// </summary>
        /// <returns>Retorna uma lista de transações com informações completas de pessoa e categoria.</returns>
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

        /// <summary>
        /// Busca uma transação específica pelo seu identificador.
        /// </summary>
        /// <param name="id">Identificador único da transação.</param>
        /// <returns>Retorna os dados da transação se encontrada, ou NotFound se não existir.</returns>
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

        /// <summary>
        /// Cria uma nova transação no sistema com validação das regras de negócio.
        /// </summary>
        /// <param name="transactionDto">Dados da transação a ser criada.</param>
        /// <returns>Retorna a transação criada com seu ID gerado.</returns>
        [HttpPost]
        public async Task<ActionResult<Transaction>> CreateTransaction(CreateTransactionDto transactionDto)
        {
            // Validações básicas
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

            // Verificar se a pessoa existe
            var person = await _context.Persons.FindAsync(transactionDto.PersonId);
            if (person == null)
            {
                return BadRequest($"Pessoa com ID {transactionDto.PersonId} não encontrada.");
            }

            // Verificar se a categoria existe
            var category = await _context.Categories.FindAsync(transactionDto.CategoryId);
            if (category == null)
            {
                return BadRequest($"Categoria com ID {transactionDto.CategoryId} não encontrada.");
            }

            // REGRA DE NEGÓCIO: Menores de 18 anos só podem ter despesas
            if (person.Age < 18 && transactionDto.Type == TransactionType.Income)
            {
                return BadRequest("Menores de 18 anos só podem registrar despesas.");
            }

            // REGRA DE NEGÓCIO: Validar compatibilidade entre tipo da transação e finalidade da categoria
            if (!IsCategoryCompatible(transactionDto.Type, category.Purpose))
            {
                return BadRequest($"A categoria '{category.Description}' não pode ser usada para transações do tipo '{transactionDto.Type}'.");
            }

            try
            {
                // Criar a entidade Transaction a partir do DTO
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

                // Carregar os dados relacionados para o retorno
                await _context.Entry(transaction).Reference(t => t.Person).LoadAsync();
                await _context.Entry(transaction).Reference(t => t.Category).LoadAsync();

                return CreatedAtAction(nameof(GetTransaction), new { id = transaction.Id }, transaction);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao criar transação: {ex.Message}");
            }
        }

        /// <summary>
        /// Atualiza os dados de uma transação existente com validação das regras de negócio.
        /// </summary>
        /// <param name="id">Identificador único da transação a ser atualizada.</param>
        /// <param name="transactionDto">Novos dados da transação.</param>
        /// <returns>Retorna NoContent se a atualização for bem-sucedida, ou erro caso contrário.</returns>
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTransaction(int id, UpdateTransactionDto transactionDto)
        {
            // Validações básicas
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

            // Verificar se a transação existe
            var existingTransaction = await _context.Transactions.FindAsync(id);
            if (existingTransaction == null)
            {
                return NotFound($"Transação com ID {id} não encontrada.");
            }

            // Verificar se a pessoa existe
            var person = await _context.Persons.FindAsync(transactionDto.PersonId);
            if (person == null)
            {
                return BadRequest($"Pessoa com ID {transactionDto.PersonId} não encontrada.");
            }

            // Verificar se a categoria existe
            var category = await _context.Categories.FindAsync(transactionDto.CategoryId);
            if (category == null)
            {
                return BadRequest($"Categoria com ID {transactionDto.CategoryId} não encontrada.");
            }

            // REGRA DE NEGÓCIO: Menores de 18 anos só podem ter despesas
            if (person.Age < 18 && transactionDto.Type == TransactionType.Income)
            {
                return BadRequest("Menores de 18 anos só podem registrar despesas.");
            }

            // REGRA DE NEGÓCIO: Validar compatibilidade entre tipo da transação e finalidade da categoria
            if (!IsCategoryCompatible(transactionDto.Type, category.Purpose))
            {
                return BadRequest($"A categoria '{category.Description}' não pode ser usada para transações do tipo '{transactionDto.Type}'.");
            }

            try
            {
                // Atualizar os dados da transação existente
                existingTransaction.Description = transactionDto.Description;
                existingTransaction.Amount = transactionDto.Amount;
                existingTransaction.Type = transactionDto.Type;
                existingTransaction.PersonId = transactionDto.PersonId;
                existingTransaction.CategoryId = transactionDto.CategoryId;

                _context.Entry(existingTransaction).State = EntityState.Modified;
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

        /// <summary>
        /// Exclui uma transação do sistema.
        /// </summary>
        /// <param name="id">Identificador único da transação a ser excluída.</param>
        /// <returns>Retorna NoContent se a exclusão for bem-sucedida, ou NotFound se a transação não existir.</returns>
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

        /// <summary>
        /// Lista todas as transações de uma pessoa específica.
        /// </summary>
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
