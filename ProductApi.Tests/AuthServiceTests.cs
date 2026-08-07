using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using ProductApi.Data;
using ProductApi.DTOs;
using ProductApi.Services;
using Xunit;

namespace ProductApi.Tests
{
    public class AuthServiceTests
    {
        private (AppDbContext context, IConfiguration config) GetDependencies()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            var context = new AppDbContext(options);
            context.Database.EnsureCreated();

            var inMemorySettings = new Dictionary<string, string?>
            {
                {"Jwt:SecretKey", "AXA_Assessment_Super_Secret_JWT_Key_2026_DotNet_Developer_Must_Be_Long_Enough_32_Bytes"},
                {"Jwt:Issuer", "ProductApi"},
                {"Jwt:Audience", "ProductApiUsers"},
                {"Jwt:ExpiryMinutes", "120"}
            };

            IConfiguration config = new ConfigurationBuilder()
                .AddInMemoryCollection(inMemorySettings)
                .Build();

            return (context, config);
        }

        [Fact]
        public async Task RegisterAsync_ValidDto_CreatesUserAndReturnsJwtToken()
        {
            // Arrange
            var (db, config) = GetDependencies();
            var service = new AuthService(db, config);
            var dto = new RegisterDto { Username = "testuser", Email = "test@example.com", Password = "Password123!" };

            // Act
            var response = await service.RegisterAsync(dto);

            // Assert
            Assert.NotNull(response.Token);
            Assert.Equal("testuser", response.Username);
            Assert.Equal("test@example.com", response.Email);
        }

        [Fact]
        public async Task RegisterAsync_DuplicateEmail_ThrowsInvalidOperationException()
        {
            // Arrange
            var (db, config) = GetDependencies();
            var service = new AuthService(db, config);
            var dto = new RegisterDto { Username = "user1", Email = "duplicate@example.com", Password = "Password123!" };
            await service.RegisterAsync(dto);

            // Act & Assert
            var duplicateDto = new RegisterDto { Username = "user2", Email = "duplicate@example.com", Password = "Password123!" };
            await Assert.ThrowsAsync<InvalidOperationException>(() => service.RegisterAsync(duplicateDto));
        }

        [Fact]
        public async Task LoginAsync_ValidCredentials_ReturnsAuthToken()
        {
            // Arrange
            var (db, config) = GetDependencies();
            var service = new AuthService(db, config);
            await service.RegisterAsync(new RegisterDto { Username = "loginuser", Email = "login@example.com", Password = "SecretPassword123" });

            // Act
            var response = await service.LoginAsync(new LoginDto { UsernameOrEmail = "loginuser", Password = "SecretPassword123" });

            // Assert
            Assert.NotNull(response.Token);
            Assert.Equal("loginuser", response.Username);
        }

        [Fact]
        public async Task LoginAsync_InvalidPassword_ThrowsUnauthorizedAccessException()
        {
            // Arrange
            var (db, config) = GetDependencies();
            var service = new AuthService(db, config);
            await service.RegisterAsync(new RegisterDto { Username = "secureuser", Email = "secure@example.com", Password = "CorrectPassword123" });

            // Act & Assert
            await Assert.ThrowsAsync<UnauthorizedAccessException>(() => 
                service.LoginAsync(new LoginDto { UsernameOrEmail = "secureuser", Password = "WrongPassword" }));
        }
    }
}
