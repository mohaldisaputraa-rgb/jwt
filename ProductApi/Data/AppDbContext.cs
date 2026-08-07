using Microsoft.EntityFrameworkCore;
using ProductApi.Models;

namespace ProductApi.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Product> Products => Set<Product>();
        public DbSet<User> Users => Set<User>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Product>(entity =>
            {
                entity.HasKey(p => p.Id);
                entity.Property(p => p.Name).IsRequired().HasMaxLength(100);
                entity.Property(p => p.Description).HasMaxLength(500);
                entity.Property(p => p.Price).HasColumnType("TEXT");
            });

            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(u => u.Id);
                entity.HasIndex(u => u.Username).IsUnique();
                entity.HasIndex(u => u.Email).IsUnique();
            });

            // Seed initial product sample data
            modelBuilder.Entity<Product>().HasData(
                new Product { Id = 1, Name = "Laptop Pro 15", Description = "High-performance laptop with 16GB RAM and 512GB SSD", Price = 1299.99m, CreatedAt = new DateTime(2026, 1, 15, 10, 0, 0, DateTimeKind.Utc) },
                new Product { Id = 2, Name = "Wireless Noise-Canceling Headphones", Description = "Premium over-ear headphones with active noise cancellation", Price = 249.50m, CreatedAt = new DateTime(2026, 1, 20, 14, 30, 0, DateTimeKind.Utc) },
                new Product { Id = 3, Name = "Mechanical Gaming Keyboard", Description = "RGB backlit mechanical keyboard with tactile switches", Price = 89.99m, CreatedAt = new DateTime(2026, 2, 1, 9, 15, 0, DateTimeKind.Utc) },
                new Product { Id = 4, Name = "4K Ultra HD Monitor 27-inch", Description = "IPS display with 144Hz refresh rate and HDR support", Price = 379.00m, CreatedAt = new DateTime(2026, 2, 10, 11, 45, 0, DateTimeKind.Utc) },
                new Product { Id = 5, Name = "Ergonomic Optical Mouse", Description = "Wireless ergonomic mouse with customizable side buttons", Price = 45.00m, CreatedAt = new DateTime(2026, 2, 12, 16, 20, 0, DateTimeKind.Utc) }
            );
        }
    }
}
