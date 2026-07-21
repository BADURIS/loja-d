using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using Moq;
using Xunit;
using FluentAssertions;
using LojaD.Application.Commands;
using LojaD.Application.DTOs;
using LojaD.Application.Interfaces;
using LojaD.Domain.Entities;
using LojaD.Domain.Repositories;

namespace LojaD.Tests
{
    public class CreateOrderCommandHandlerTests
    {
        private readonly Mock<IUnitOfWork> _uowMock;
        private readonly Mock<IMapper> _mapperMock;
        private readonly Mock<IEventBus> _eventBusMock;
        private readonly CreateOrderCommandHandler _handler;

        public CreateOrderCommandHandlerTests()
        {
            _uowMock = new Mock<IUnitOfWork>();
            _mapperMock = new Mock<IMapper>();
            _eventBusMock = new Mock<IEventBus>();
            _handler = new CreateOrderCommandHandler(_uowMock.Object, _mapperMock.Object, _eventBusMock.Object);
        }

        [Fact]
        public async Task Handle_ShouldCalculateTotalAmountCorrectly_WithDefaultValues()
        {
            // Arrange
            var userId = Guid.NewGuid();
            var productId = Guid.NewGuid();
            var user = new User { Id = userId, Name = "Helena" };
            var product = new Product { Id = productId, Name = "Vestido Midi", Price = 1000m, Stock = 10 };

            _uowMock.Setup(u => u.Users.GetByIdAsync(userId)).ReturnsAsync(user);
            _uowMock.Setup(u => u.Products.GetByIdAsync(productId)).ReturnsAsync(product);
            _uowMock.Setup(u => u.Orders.AddAsync(It.IsAny<Order>())).Returns(Task.CompletedTask);
            _uowMock.Setup(u => u.CompleteAsync()).ReturnsAsync(1);
            _uowMock.Setup(u => u.Loyalties.GetByUserIdAsync(userId)).ReturnsAsync(new LoyaltyProgram());

            var request = new CreateOrderRequest
            {
                Items = new List<CreateOrderItemRequest> { new() { ProductId = productId, Quantity = 1 } },
                PaymentMethod = "Pix",
                ShippingStreet = "Rua A",
                ShippingCity = "SP",
                ShippingState = "SP",
                ShippingZipCode = "12345"
            };

            var command = new CreateOrderCommand(userId, request);

            // Act
            await _handler.Handle(command, CancellationToken.None);

            // Assert
            _uowMock.Verify(u => u.Orders.AddAsync(It.Is<Order>(o => 
                o.UserId == userId &&
                o.TotalAmount == 1000m && // Frete grátis >= 1000
                o.ShippingFee == 0m &&
                o.DiscountAmount == 0m
            )), Times.Once);
        }

        [Fact]
        public async Task Handle_ShouldApply10PercentDiscount_WhenAURA10CouponIsUsed()
        {
            // Arrange
            var userId = Guid.NewGuid();
            var productId = Guid.NewGuid();
            var user = new User { Id = userId, Name = "Helena" };
            var product = new Product { Id = productId, Name = "Vestido Midi", Price = 500m, Stock = 10 };

            _uowMock.Setup(u => u.Users.GetByIdAsync(userId)).ReturnsAsync(user);
            _uowMock.Setup(u => u.Products.GetByIdAsync(productId)).ReturnsAsync(product);
            _uowMock.Setup(u => u.Orders.AddAsync(It.IsAny<Order>())).Returns(Task.CompletedTask);
            _uowMock.Setup(u => u.CompleteAsync()).ReturnsAsync(1);
            _uowMock.Setup(u => u.Loyalties.GetByUserIdAsync(userId)).ReturnsAsync(new LoyaltyProgram());

            var request = new CreateOrderRequest
            {
                Items = new List<CreateOrderItemRequest> { new() { ProductId = productId, Quantity = 2 } }, // Total = R$ 1000
                PaymentMethod = "Pix",
                ShippingStreet = "Rua A",
                ShippingCity = "SP",
                ShippingState = "SP",
                ShippingZipCode = "12345",
                CouponCode = "AURA10"
            };

            var command = new CreateOrderCommand(userId, request);

            // Act
            await _handler.Handle(command, CancellationToken.None);

            // Assert
            // Total: 1000 (itens) + 0 (frete grátis >= 1000) - 100 (cupom 10%) = 900
            _uowMock.Verify(u => u.Orders.AddAsync(It.Is<Order>(o => 
                o.TotalAmount == 900m &&
                o.DiscountAmount == 100m
            )), Times.Once);
        }

        [Fact]
        public async Task Handle_ShouldThrowException_WhenStockIsInsufficient()
        {
            // Arrange
            var userId = Guid.NewGuid();
            var productId = Guid.NewGuid();
            var user = new User { Id = userId, Name = "Helena" };
            var product = new Product { Id = productId, Name = "Vestido Midi", Price = 500m, Stock = 1 }; // Estoque é 1

            _uowMock.Setup(u => u.Users.GetByIdAsync(userId)).ReturnsAsync(user);
            _uowMock.Setup(u => u.Products.GetByIdAsync(productId)).ReturnsAsync(product);

            var request = new CreateOrderRequest
            {
                Items = new List<CreateOrderItemRequest> { new() { ProductId = productId, Quantity = 2 } }, // Pede 2
                PaymentMethod = "Pix",
                ShippingStreet = "Rua A",
                ShippingCity = "SP",
                ShippingState = "SP",
                ShippingZipCode = "12345"
            };

            var command = new CreateOrderCommand(userId, request);

            // Act & Assert
            Func<Task> act = async () => await _handler.Handle(command, CancellationToken.None);
            await act.Should().ThrowAsync<Exception>().WithMessage("Estoque insuficiente para o produto 'Vestido Midi'.");
        }
    }
}
