using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using ProductApi.Data;
using ProductApi.Models;
using ProductApi.Repositories;
using Xunit;

namespace ProductApi.Tests
{
    public class ProductRepositoryTests
    {
        private AppDbContext GetInMemoryDbContext(string dbName)
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: dbName)
                .Options;

            var context = new AppDbContext(options);
            context.Database.EnsureCreated();
            return context;
        }

        [Fact]
        public async Task CreateAsync_AddsProductSuccessfully()
        {
            // Arrange
            using var db = GetInMemoryDbContext(Guid.NewGuid().ToString());
            var repo = new ProductRepository(db);
            var product = new Product { Name = "Test Monitor", Price = 299.99m, Description = "Full HD Monitor" };

            // Act
            var result = await repo.CreateAsync(product);

            // Assert
            Assert.True(result.Id > 0);
            Assert.Equal("Test Monitor", result.Name);
            Assert.Equal(299.99m, result.Price);
        }

        [Fact]
        public async Task GetAllAsync_FiltersByNameAndPriceRangeCorrectly()
        {
            // Arrange
            using var db = GetInMemoryDbContext(Guid.NewGuid().ToString());
            var repo = new ProductRepository(db);
            
            await repo.CreateAsync(new Product { Name = "Gaming Laptop", Price = 1500m, Description = "High end" });
            await repo.CreateAsync(new Product { Name = "Gaming Headset", Price = 100m, Description = "RGB" });
            await repo.CreateAsync(new Product { Name = "Office Desk", Price = 250m, Description = "Wooden" });

            // Act: Filter by name "Gaming" and price range 50 - 200
            var results = (await repo.GetAllAsync("Gaming", 50m, 200m)).ToList();

            // Assert (Matches 'Gaming Headset' $100 and seeded 'Mechanical Gaming Keyboard' $89.99)
            Assert.Equal(2, results.Count);
            Assert.Contains(results, p => p.Name == "Gaming Headset");
        }

        [Fact]
        public async Task UpdateAsync_UpdatesExistingProduct()
        {
            // Arrange
            using var db = GetInMemoryDbContext(Guid.NewGuid().ToString());
            var repo = new ProductRepository(db);
            var initial = await repo.CreateAsync(new Product { Name = "Old Phone", Price = 300m });

            // Act
            var updated = await repo.UpdateAsync(initial.Id, new Product { Name = "Smartphone Pro", Price = 499.99m, Description = "5G Enabled" });

            // Assert
            Assert.NotNull(updated);
            Assert.Equal("Smartphone Pro", updated!.Name);
            Assert.Equal(499.99m, updated.Price);
        }

        [Fact]
        public async Task DeleteAsync_RemovesProductFromDatabase()
        {
            // Arrange
            using var db = GetInMemoryDbContext(Guid.NewGuid().ToString());
            var repo = new ProductRepository(db);
            var created = await repo.CreateAsync(new Product { Name = "Temporary Item", Price = 10m });

            // Act
            var success = await repo.DeleteAsync(created.Id);
            var found = await repo.GetByIdAsync(created.Id);

            // Assert
            Assert.True(success);
            Assert.Null(found);
        }
    }
}
