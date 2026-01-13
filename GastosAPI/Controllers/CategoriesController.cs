using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GastosAPI.Data;
using GastosAPI.Models;

namespace GastosAPI.Controllers
{
    /// <summary>
    /// Controller responsável pelo gerenciamento de categorias no sistema.
    /// Fornece endpoints para criação e listagem de categorias.
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class CategoriesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        /// <summary>
        /// Construtor que injeta o contexto do banco de dados.
        /// </summary>
        /// <param name="context">Contexto do Entity Framework para acesso aos dados.</param>
        public CategoriesController(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Lista todas as categorias cadastradas no sistema.
        /// </summary>
        /// <returns>Retorna uma lista de categorias com suas informações.</returns>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Category>>> GetCategories()
        {
            var categories = await _context.Categories
                .Include(c => c.Transactions)
                .ToListAsync();
            
            return Ok(categories);
        }

        /// <summary>
        /// Busca uma categoria específica pelo seu identificador.
        /// </summary>
        /// <param name="id">Identificador único da categoria.</param>
        /// <returns>Retorna os dados da categoria se encontrada, ou NotFound se não existir.</returns>
        [HttpGet("{id}")]
        public async Task<ActionResult<Category>> GetCategory(int id)
        {
            var category = await _context.Categories
                .Include(c => c.Transactions)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (category == null)
            {
                return NotFound($"Categoria com ID {id} não encontrada.");
            }

            return Ok(category);
        }

        /// <summary>
        /// Cria uma nova categoria no sistema.
        /// </summary>
        /// <param name="category">Dados da categoria a ser criada.</param>
        /// <returns>Retorna a categoria criada com seu ID gerado.</returns>
        [HttpPost]
        public async Task<ActionResult<Category>> CreateCategory(Category category)
        {
            // Validações básicas
            if (string.IsNullOrWhiteSpace(category.Description))
            {
                return BadRequest("A descrição da categoria é obrigatória.");
            }

            if (category.Description.Length > 200)
            {
                return BadRequest("A descrição da categoria não pode ter mais de 200 caracteres.");
            }

            // Verificar se já existe uma categoria com a mesma descrição
            var existingCategory = await _context.Categories
                .FirstOrDefaultAsync(c => c.Description.ToLower() == category.Description.ToLower());

            if (existingCategory != null)
            {
                return BadRequest("Já existe uma categoria com esta descrição.");
            }

            try
            {
                _context.Categories.Add(category);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetCategory), new { id = category.Id }, category);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao criar categoria: {ex.Message}");
            }
        }

        /// <summary>
        /// Atualiza os dados de uma categoria existente.
        /// </summary>
        /// <param name="id">Identificador único da categoria a ser atualizada.</param>
        /// <param name="category">Novos dados da categoria.</param>
        /// <returns>Retorna NoContent se a atualização for bem-sucedida, ou erro caso contrário.</returns>
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCategory(int id, Category category)
        {
            if (id != category.Id)
            {
                return BadRequest("ID da categoria não corresponde ao ID da requisição.");
            }

            // Validações básicas
            if (string.IsNullOrWhiteSpace(category.Description))
            {
                return BadRequest("A descrição da categoria é obrigatória.");
            }

            if (category.Description.Length > 200)
            {
                return BadRequest("A descrição da categoria não pode ter mais de 200 caracteres.");
            }

            // Verificar se já existe outra categoria com a mesma descrição
            var existingCategory = await _context.Categories
                .FirstOrDefaultAsync(c => c.Id != id && c.Description.ToLower() == category.Description.ToLower());

            if (existingCategory != null)
            {
                return BadRequest("Já existe outra categoria com esta descrição.");
            }

            _context.Entry(category).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
                return NoContent();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!CategoryExists(id))
                {
                    return NotFound($"Categoria com ID {id} não encontrada.");
                }
                else
                {
                    throw;
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao atualizar categoria: {ex.Message}");
            }
        }

        /// <summary>
        /// Exclui uma categoria do sistema.
        /// Não permite exclusão se houver transações associadas.
        /// </summary>
        /// <param name="id">Identificador único da categoria a ser excluída.</param>
        /// <returns>Retorna NoContent se a exclusão for bem-sucedida, ou erro caso contrário.</returns>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var category = await _context.Categories
                .Include(c => c.Transactions)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (category == null)
            {
                return NotFound($"Categoria com ID {id} não encontrada.");
            }

            // Verificar se há transações associadas
            if (category.Transactions.Any())
            {
                return BadRequest("Não é possível excluir uma categoria que possui transações associadas.");
            }

            try
            {
                _context.Categories.Remove(category);
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao excluir categoria: {ex.Message}");
            }
        }

        /// <summary>
        /// Verifica se uma categoria existe no sistema.
        /// </summary>
        /// <param name="id">Identificador único da categoria.</param>
        /// <returns>Retorna true se a categoria existir, false caso contrário.</returns>
        private bool CategoryExists(int id)
        {
            return _context.Categories.Any(e => e.Id == id);
        }
    }
}
