using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GastosAPI.Data;
using GastosAPI.Models;

namespace GastosAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PersonsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PersonsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Person>>> GetPersons()
        {
            return await _context.Persons.ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Person>> GetPerson(int id)
        {
            var person = await _context.Persons.FindAsync(id);

            if (person == null)
            {
                return NotFound($"Pessoa com ID {id} não encontrada.");
            }

            return Ok(person);
        }

        [HttpPost]
        public async Task<ActionResult<Person>> CreatePerson(Person person)
        {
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

            _context.Persons.Add(person);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetPerson), new { id = person.Id }, person);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePerson(int id)
        {
            var person = await _context.Persons.FindAsync(id);
            if (person == null)
            {
                return NotFound($"Pessoa com ID {id} não encontrada.");
            }

            _context.Persons.Remove(person);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdatePerson(int id, Person person)
        {
            if (id != person.Id)
            {
                return BadRequest("ID da pessoa não corresponde ao ID da requisição.");
            }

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

        private bool PersonExists(int id)
        {
            return _context.Persons.Any(e => e.Id == id);
        }
    }
}
