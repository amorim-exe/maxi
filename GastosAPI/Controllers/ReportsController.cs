using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GastosAPI.Data;
using GastosAPI.Models;

namespace GastosAPI.Controllers
{
    /// <summary>
    /// Controller responsável pelas consultas de totais no sistema.
    /// Fornece endpoints para visualização de resumos financeiros por pessoa e por categoria.
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class ReportsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        /// <summary>
        /// Construtor que injeta o contexto do banco de dados.
        /// </summary>
        /// <param name="context">Contexto do Entity Framework para acesso aos dados.</param>
        public ReportsController(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// DTO para representar os totais de uma pessoa.
        /// Contém informações sobre receitas, despesas e saldo.
        /// </summary>
        public class PersonTotalsDto
        {
            /// <summary>
            /// Identificador único da pessoa.
            /// </summary>
            public int PersonId { get; set; }

            /// <summary>
            /// Nome da pessoa.
            /// </summary>
            public string PersonName { get; set; } = string.Empty;

            /// <summary>
            /// Idade da pessoa.
            /// </summary>
            public int PersonAge { get; set; }

            /// <summary>
            /// Total de receitas da pessoa.
            /// </summary>
            public decimal TotalIncome { get; set; }

            /// <summary>
            /// Total de despesas da pessoa.
            /// </summary>
            public decimal TotalExpense { get; set; }

            /// <summary>
            /// Saldo líquido da pessoa (receitas - despesas).
            /// </summary>
            public decimal Balance => TotalIncome - TotalExpense;

            /// <summary>
            /// Quantidade de transações da pessoa.
            /// </summary>
            public int TransactionCount { get; set; }
        }

        /// <summary>
        /// DTO para representar o resumo geral de todas as pessoas.
        /// Contém os totais acumulados de todo o sistema.
        /// </summary>
        public class GeneralSummaryDto
        {
            /// <summary>
            /// Total geral de receitas de todas as pessoas.
            /// </summary>
            public decimal TotalIncome { get; set; }

            /// <summary>
            /// Total geral de despesas de todas as pessoas.
            /// </summary>
            public decimal TotalExpense { get; set; }

            /// <summary>
            /// Saldo líquido geral do sistema (receitas - despesas).
            /// </summary>
            public decimal TotalBalance => TotalIncome - TotalExpense;

            /// <summary>
            /// Quantidade total de pessoas no sistema.
            /// </summary>
            public int TotalPersons { get; set; }

            /// <summary>
            /// Quantidade total de transações no sistema.
            /// </summary>
            public int TotalTransactions { get; set; }
        }

        /// <summary>
        /// DTO para representar o resultado completo do relatório por pessoa.
        /// Contém a lista de totais por pessoa e o resumo geral.
        /// </summary>
        public class PersonReportDto
        {
            /// <summary>
            /// Lista de totais individuais por pessoa.
            /// </summary>
            public List<PersonTotalsDto> PersonTotals { get; set; } = new();

            /// <summary>
            /// Resumo geral de todas as pessoas.
            /// </summary>
            public GeneralSummaryDto GeneralSummary { get; set; } = new();
        }

        /// <summary>
        /// Obtém os totais financeiros por pessoa.
        /// Lista todas as pessoas com seus respectivos totais de receitas, despesas e saldo.
        /// </summary>
        /// <returns>Retorna o relatório completo com totais por pessoa e resumo geral.</returns>
        [HttpGet("persons")]
        public async Task<ActionResult<PersonReportDto>> GetTotalsByPerson()
        {
            try
            {
                // Obter todas as pessoas com suas transações
                var persons = await _context.Persons
                    .Include(p => p.Transactions)
                    .ToListAsync();

                var personTotals = new List<PersonTotalsDto>();
                var generalSummary = new GeneralSummaryDto();

                foreach (var person in persons)
                {
                    var incomeTransactions = person.Transactions.Where(t => t.Type == TransactionType.Income);
                    var expenseTransactions = person.Transactions.Where(t => t.Type == TransactionType.Expense);

                    var personTotal = new PersonTotalsDto
                    {
                        PersonId = person.Id,
                        PersonName = person.Name,
                        PersonAge = person.Age,
                        TotalIncome = incomeTransactions.Sum(t => t.Amount),
                        TotalExpense = expenseTransactions.Sum(t => t.Amount),
                        TransactionCount = person.Transactions.Count
                    };

                    personTotals.Add(personTotal);

                    // Acumular totais gerais
                    generalSummary.TotalIncome += personTotal.TotalIncome;
                    generalSummary.TotalExpense += personTotal.TotalExpense;
                    generalSummary.TotalTransactions += personTotal.TransactionCount;
                }

                generalSummary.TotalPersons = persons.Count;

                var report = new PersonReportDto
                {
                    PersonTotals = personTotals.OrderBy(p => p.PersonName).ToList(),
                    GeneralSummary = generalSummary
                };

                return Ok(report);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao gerar relatório por pessoa: {ex.Message}");
            }
        }

        /// <summary>
        /// Obtém os totais financeiros por categoria (funcionalidade opcional).
        /// Lista todas as categorias com seus respectivos totais de receitas, despesas e saldo.
        /// </summary>
        /// <returns>Retorna o relatório completo com totais por categoria e resumo geral.</returns>
        [HttpGet("categories")]
        public async Task<ActionResult<object>> GetTotalsByCategory()
        {
            try
            {
                // Obter todas as categorias com suas transações
                var categories = await _context.Categories
                    .Include(c => c.Transactions)
                        .ThenInclude(t => t.Person)
                    .ToListAsync();

                var categoryTotals = new List<object>();
                var generalSummary = new
                {
                    TotalIncome = 0m,
                    TotalExpense = 0m,
                    TotalBalance = 0m,
                    TotalCategories = 0,
                    TotalTransactions = 0
                };

                foreach (var category in categories)
                {
                    var incomeTransactions = category.Transactions.Where(t => t.Type == TransactionType.Income);
                    var expenseTransactions = category.Transactions.Where(t => t.Type == TransactionType.Expense);

                    var totalIncome = incomeTransactions.Sum(t => t.Amount);
                    var totalExpense = expenseTransactions.Sum(t => t.Amount);
                    var transactionCount = category.Transactions.Count;

                    var categoryTotal = new
                    {
                        CategoryId = category.Id,
                        CategoryDescription = category.Description,
                        CategoryPurpose = category.Purpose.ToString(),
                        TotalIncome = totalIncome,
                        TotalExpense = totalExpense,
                        Balance = totalIncome - totalExpense,
                        TransactionCount = transactionCount,
                        Persons = category.Transactions.Select(t => new { t.Person.Id, t.Person.Name }).Distinct().ToList()
                    };

                    categoryTotals.Add(categoryTotal);

                    // Acumular totais gerais
                    generalSummary = new
                    {
                        TotalIncome = generalSummary.TotalIncome + totalIncome,
                        TotalExpense = generalSummary.TotalExpense + totalExpense,
                        TotalBalance = generalSummary.TotalIncome + totalIncome - (generalSummary.TotalExpense + totalExpense),
                        TotalCategories = generalSummary.TotalCategories + 1,
                        TotalTransactions = generalSummary.TotalTransactions + transactionCount
                    };
                }

                var report = new
                {
                    CategoryTotals = categoryTotals.OrderBy(c => ((dynamic)c).CategoryDescription).ToList(),
                    GeneralSummary = generalSummary
                };

                return Ok(report);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao gerar relatório por categoria: {ex.Message}");
            }
        }

        /// <summary>
        /// Obtém um resumo geral do sistema.
        /// Fornece uma visão rápida dos totais gerais sem detalhes individuais.
        /// </summary>
        /// <returns>Retorna o resumo geral do sistema.</returns>
        [HttpGet("summary")]
        public async Task<ActionResult<GeneralSummaryDto>> GetGeneralSummary()
        {
            try
            {
                var persons = await _context.Persons
                    .Include(p => p.Transactions)
                    .ToListAsync();

                var allTransactions = persons.SelectMany(p => p.Transactions).ToList();

                var summary = new GeneralSummaryDto
                {
                    TotalIncome = allTransactions.Where(t => t.Type == TransactionType.Income).Sum(t => t.Amount),
                    TotalExpense = allTransactions.Where(t => t.Type == TransactionType.Expense).Sum(t => t.Amount),
                    TotalPersons = persons.Count,
                    TotalTransactions = allTransactions.Count
                };

                return Ok(summary);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao gerar resumo geral: {ex.Message}");
            }
        }

        /// <summary>
        /// Obtém os totais de uma pessoa específica.
        /// </summary>
        /// <param name="personId">Identificador único da pessoa.</param>
        /// <returns>Retorna os totais detalhados da pessoa especificada.</returns>
        [HttpGet("persons/{personId}")]
        public async Task<ActionResult<PersonTotalsDto>> GetTotalsByPersonId(int personId)
        {
            try
            {
                var person = await _context.Persons
                    .Include(p => p.Transactions)
                    .FirstOrDefaultAsync(p => p.Id == personId);

                if (person == null)
                {
                    return NotFound($"Pessoa com ID {personId} não encontrada.");
                }

                var incomeTransactions = person.Transactions.Where(t => t.Type == TransactionType.Income);
                var expenseTransactions = person.Transactions.Where(t => t.Type == TransactionType.Expense);

                var personTotal = new PersonTotalsDto
                {
                    PersonId = person.Id,
                    PersonName = person.Name,
                    PersonAge = person.Age,
                    TotalIncome = incomeTransactions.Sum(t => t.Amount),
                    TotalExpense = expenseTransactions.Sum(t => t.Amount),
                    TransactionCount = person.Transactions.Count
                };

                return Ok(personTotal);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao gerar totais da pessoa: {ex.Message}");
            }
        }
    }
}
