using Microsoft.EntityFrameworkCore;
using GastosAPI.Models;

namespace GastosAPI.Data
{
    /// <summary>
    /// Contexto do banco de dados do sistema de controle de gastos.
    /// Responsável por mapear as entidades para as tabelas do banco de dados SQLite.
    /// </summary>
    public class ApplicationDbContext : DbContext
    {
        /// <summary>
        /// Construtor que recebe as opções de configuração do DbContext.
        /// </summary>
        /// <param name="options">Opções de configuração do Entity Framework.</param>
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        /// <summary>
        /// DbSet para a entidade Person - representa a tabela de pessoas no banco de dados.
        /// </summary>
        public DbSet<Person> Persons { get; set; }

        /// <summary>
        /// DbSet para a entidade Category - representa a tabela de categorias no banco de dados.
        /// </summary>
        public DbSet<Category> Categories { get; set; }

        /// <summary>
        /// DbSet para a entidade Transaction - representa a tabela de transações no banco de dados.
        /// </summary>
        public DbSet<Transaction> Transactions { get; set; }

        /// <summary>
        /// Configuração do modelo de dados - define regras de mapeamento e relacionamentos.
        /// </summary>
        /// <param name="modelBuilder">Construtor de modelos do Entity Framework.</param>
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configuração da entidade Person
            modelBuilder.Entity<Person>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Age).IsRequired();
                
                // Configuração para exclusão em cascata: ao deletar uma pessoa, deletar todas as suas transações
                entity.HasMany(p => p.Transactions)
                      .WithOne(t => t.Person)
                      .HasForeignKey(t => t.PersonId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // Configuração da entidade Category
            modelBuilder.Entity<Category>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Description).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Purpose).IsRequired();
                
                // Configuração do relacionamento com transações
                entity.HasMany(c => c.Transactions)
                      .WithOne(t => t.Category)
                      .HasForeignKey(t => t.CategoryId)
                      .OnDelete(DeleteBehavior.Restrict); // Não permite deletar categoria se houver transações associadas
            });

            // Configuração da entidade Transaction
            modelBuilder.Entity<Transaction>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Description).IsRequired().HasMaxLength(500);
                entity.Property(e => e.Amount).IsRequired().HasPrecision(18, 2);
                entity.Property(e => e.Type).IsRequired();
                entity.Property(e => e.CreatedAt).IsRequired();
                entity.Property(e => e.PersonId).IsRequired();
                entity.Property(e => e.CategoryId).IsRequired();
            });

            // Inserção de dados iniciais - categorias padrão
            modelBuilder.Entity<Category>().HasData(
                new Category { Id = 1, Description = "Alimentação", Purpose = CategoryPurpose.Expense },
                new Category { Id = 2, Description = "Transporte", Purpose = CategoryPurpose.Expense },
                new Category { Id = 3, Description = "Moradia", Purpose = CategoryPurpose.Expense },
                new Category { Id = 4, Description = "Saúde", Purpose = CategoryPurpose.Expense },
                new Category { Id = 5, Description = "Educação", Purpose = CategoryPurpose.Expense },
                new Category { Id = 6, Description = "Lazer", Purpose = CategoryPurpose.Expense },
                new Category { Id = 7, Description = "Salário", Purpose = CategoryPurpose.Income },
                new Category { Id = 8, Description = "Investimentos", Purpose = CategoryPurpose.Income },
                new Category { Id = 9, Description = "Outros", Purpose = CategoryPurpose.Both }
            );
        }
    }
}
