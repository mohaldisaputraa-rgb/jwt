using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Moq;
using ProductApi.Controllers;
using ProductApi.DTOs;
using ProductApi.Models;
using ProductApi.Repositories;
using Xunit;

namespace ProductApi.Tests
{
    public class ProductsControllerTests
    {
        private readonly Mock<IProductRepository> _mockRepo;
        private readonly ProductsController _controller;

        public ProductsControllerTests()
        {
            _mockRepo = new Mock<IProductRepository>();
            _controller = new ProductsController(_mockRepo.Object);
        }

        [Fact]
        public async Task GetAll_ReturnsOkResultWithProductList()
        {
            // Arrange
            var sampleProducts = new List<Product>
            {
                new Product { Id = 1, Name = "Product A", Price = 50m },
                new Product { Id = 2, Name = "Product B", Price = 100m }
            };

            _mockRepo.Setup(r => r.GetAllAsync(It.IsAny<string?>(), It.IsAny<decimal?>(), It.IsAny<decimal?>()))
                     .ReturnsAsync(sampleProducts);

            // Act
            var actionResult = await _controller.GetAll(null, null, null);

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
            var dtos = Assert.IsAssignableFrom<IEnumerable<ProductDto>>(okResult.Value);
            Assert.Equal(2, dtos.Count());
        }

        [Fact]
        public async Task GetById_ProductNotFound_ReturnsNotFoundResult()
        {
            // Arrange
            _mockRepo.Setup(r => r.GetByIdAsync(999)).ReturnsAsync((Product?)null);

            // Act
            var actionResult = await _controller.GetById(999);

            // Assert
            Assert.IsType<NotFoundObjectResult>(actionResult.Result);
        }

        [Fact]
        public async Task Create_ValidDto_ReturnsCreatedAtActionResult()
        {
            // Arrange
            var createDto = new CreateProductDto { Name = "New Gadget", Price = 199.99m, Description = "Latest tech" };
            var createdProduct = new Product { Id = 10, Name = "New Gadget", Price = 199.99m, Description = "Latest tech" };

            _mockRepo.Setup(r => r.CreateAsync(It.IsAny<Product>())).ReturnsAsync(createdProduct);

            // Act
            var actionResult = await _controller.Create(createDto);

            // Assert
            var createdAtResult = Assert.IsType<CreatedAtActionResult>(actionResult.Result);
            var resultDto = Assert.IsType<ProductDto>(createdAtResult.Value);
            Assert.Equal(10, resultDto.Id);
            Assert.Equal("New Gadget", resultDto.Name);
        }
    }
}
