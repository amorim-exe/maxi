using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GastosAPI.Data;
using GastosAPI.Models;

namespace GastosAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CategoriesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CategoriesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Category>>> GetCategories()
        {
            return await _context.Categories
                .Include(c => c.Transactions)
                .OrderBy(c => c.Description)
                .ToListAsync();
        }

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

        [HttpPost]
        public async Task<ActionResult<Category>> CreateCategory(Category category)
        {
            if (string.IsNullOrWhiteSpace(category.Description))
            {
                return BadRequest("A descrição da categoria é obrigatória.");
            }

            if (category.Description.Length > 200)
            {
                return BadRequest("A descrição não pode ter mais de 200 caracteres.");
            }

            _context.Categories.Add(category);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetCategory), new { id = category.Id }, category);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCategory(int id, Category category)
        {
            if (id != category.Id)
            {
                return BadRequest("ID da categoria não corresponde ao ID da requisição.");
            }

            if (string.IsNullOrWhiteSpace(category.Description))
            {
                return BadRequest("A descrição da categoria é obrigatória.");
            }

            if (category.Description.Length > 200)
            {
                return BadRequest("A descrição não pode ter mais de 200 caracteres.");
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
