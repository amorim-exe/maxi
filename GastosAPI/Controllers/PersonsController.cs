using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GastosAPI.Data;
using GastosAPI.Models;

namespace GastosAPI.Controllers
{
    /// <summary>
    /// Controller responsável pelo gerenciamento de pessoas no sistema.
    /// Fornece endpoints para criação, listagem e exclusão de pessoas.
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class PersonsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        /// <summary>
        /// Construtor que injeta o contexto do banco de dados.
        /// </summary>
        /// <param name="context">Contexto do Entity Framework para acesso aos dados.</param>
        public PersonsController(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Lista todas as pessoas cadastradas no sistema.
        /// </summary>
        /// <returns>Retorna uma lista de pessoas com suas informações básicas.</returns>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Person>>> GetPersons()
        {
            var persons = await _context.Persons
                .Include(p => p.Transactions)
                .ToListAsync();
            
            return Ok(persons);
        }

        /// <summary>
        /// Busca uma pessoa específica pelo seu identificador.
        /// </summary>
        /// <param name="id">Identificador único da pessoa.</param>
        /// <returns>Retorna os dados da pessoa se encontrada, ou NotFound se não existir.</returns>
        [HttpGet("{id}")]
        public async Task<ActionResult<Person>> GetPerson(int id)
        {
            var person = await _context.Persons
                .Include(p => p.Transactions)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (person == null)
            {
                return NotFound($"Pessoa com ID {id} não encontrada.");
            }

            return Ok(person);
        }

        /// <summary>
        /// Cria uma nova pessoa no sistema.
        /// </summary>
        /// <param name="person">Dados da pessoa a ser criada.</param>
        /// <returns>Retorna a pessoa criada com seu ID gerado.</returns>
        [HttpPost]
        public async Task<ActionResult<Person>> CreatePerson(Person person)
        {
            // Validações básicas
            if (string.IsNullOrWhiteSpace(person.Name))
            {
                return BadRequest("O nome da pessoa é obrigatório.");
            }

            if (person.Age <= 0)
            {
                return BadRequest("A idade deve ser um número positivo.");
            }

            if (person.Age > 120)
            {
                return BadRequest("A idade não pode ser maior que 120 anos.");
            }

            try
            {
                _context.Persons.Add(person);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetPerson), new { id = person.Id }, person);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao criar pessoa: {ex.Message}");
            }
        }

        /// <summary>
        /// Exclui uma pessoa do sistema.
        /// Automaticamente exclui todas as transações associadas a esta pessoa (cascade delete).
        /// </summary>
        /// <param name="id">Identificador único da pessoa a ser excluída.</param>
        /// <returns>Retorna NoContent se a exclusão for bem-sucedida, ou NotFound se a pessoa não existir.</returns>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePerson(int id)
        {
            var person = await _context.Persons.FindAsync(id);
            if (person == null)
            {
                return NotFound($"Pessoa com ID {id} não encontrada.");
            }

            try
            {
                _context.Persons.Remove(person);
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao excluir pessoa: {ex.Message}");
            }
        }

        /// <summary>
        /// Atualiza os dados de uma pessoa existente.
        /// </summary>
        /// <param name="id">Identificador único da pessoa a ser atualizada.</param>
        /// <param name="person">Novos dados da pessoa.</param>
        /// <returns>Retorna NoContent se a atualização for bem-sucedida, ou erro caso contrário.</returns>
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdatePerson(int id, Person person)
        {
            if (id != person.Id)
            {
                return BadRequest("ID da pessoa não corresponde ao ID da requisição.");
            }

            // Validações básicas
            if (string.IsNullOrWhiteSpace(person.Name))
            {
                return BadRequest("O nome da pessoa é obrigatório.");
            }

            if (person.Age <= 0)
            {
                return BadRequest("A idade deve ser um número positivo.");
            }

            if (person.Age > 120)
            {
                return BadRequest("A idade não pode ser maior que 120 anos.");
            }

            _context.Entry(person).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
                return NoContent();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!PersonExists(id))
                {
                    return NotFound($"Pessoa com ID {id} não encontrada.");
                }
                else
                {
                    throw;
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao atualizar pessoa: {ex.Message}");
            }
        }

        /// <summary>
        /// Verifica se uma pessoa existe no sistema.
        /// </summary>
        /// <param name="id">Identificador único da pessoa.</param>
        /// <returns>Retorna true se a pessoa existir, false caso contrário.</returns>
        private bool PersonExists(int id)
        {
            return _context.Persons.Any(e => e.Id == id);
        }
    }
}
