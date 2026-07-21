using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using MediatR;
using LojaD.Application.DTOs;
using LojaD.Application.Events;
using LojaD.Application.Interfaces;
using LojaD.Domain.Entities;
using LojaD.Domain.Repositories;

namespace LojaD.Application.Commands
{
    public record CreateOrderCommand(Guid UserId, CreateOrderRequest Request) : IRequest<OrderDto>;

    public class CreateOrderCommandHandler : IRequestHandler<CreateOrderCommand, OrderDto>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly IEventBus _eventBus;

        public CreateOrderCommandHandler(IUnitOfWork unitOfWork, IMapper mapper, IEventBus eventBus)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _eventBus = eventBus;
        }

        public async Task<OrderDto> Handle(CreateOrderCommand command, CancellationToken cancellationToken)
        {
            var userId = command.UserId;
            var request = command.Request;

            var user = await _unitOfWork.Users.GetByIdAsync(userId);
            if (user == null)
            {
                throw new Exception("Usuário não encontrado.");
            }

            if (request.Items == null || !request.Items.Any())
            {
                throw new Exception("O pedido deve conter pelo menos um item.");
            }

            var order = new Order
            {
                UserId = userId,
                PaymentMethod = request.PaymentMethod,
                ShippingStreet = request.ShippingStreet,
                ShippingCity = request.ShippingCity,
                ShippingState = request.ShippingState,
                ShippingZipCode = request.ShippingZipCode,
                CouponCode = request.CouponCode,
                Status = Domain.Enums.OrderStatus.Pending
            };

            decimal itemsTotal = 0;
            var orderItems = new List<OrderItem>();

            foreach (var itemReq in request.Items)
            {
                var product = await _unitOfWork.Products.GetByIdAsync(itemReq.ProductId);
                if (product == null)
                {
                    throw new Exception($"Produto com ID {itemReq.ProductId} não encontrado.");
                }

                if (product.Stock < itemReq.Quantity)
                {
                    throw new Exception($"Estoque insuficiente para o produto '{product.Name}'.");
                }

                // Deduz estoque
                product.Stock -= itemReq.Quantity;
                _unitOfWork.Products.Update(product);

                var price = product.PromotionalPrice ?? product.Price;
                var orderItem = new OrderItem
                {
                    OrderId = order.Id,
                    ProductId = product.Id,
                    Quantity = itemReq.Quantity,
                    Price = price,
                    Product = product // Referência para mapeamento no DTO
                };

                itemsTotal += price * itemReq.Quantity;
                orderItems.Add(orderItem);
            }

            order.Items = orderItems;

            // Frete grátis para pedidos acima de R$ 1000,00, caso contrário R$ 30,00
            order.ShippingFee = itemsTotal >= 1000m ? 0m : 30m;

            // Aplicar desconto de cupom
            if (!string.IsNullOrEmpty(request.CouponCode))
            {
                if (request.CouponCode.ToUpper() == "AURA10")
                {
                    order.DiscountAmount = Math.Round(itemsTotal * 0.10m, 2); // 10% de desconto
                }
                else if (request.CouponCode.ToUpper() == "BEMVINDA")
                {
                    order.DiscountAmount = 100m; // R$ 100,00 de desconto
                }
            }

            order.TotalAmount = itemsTotal + order.ShippingFee - order.DiscountAmount;
            if (order.TotalAmount < 0)
            {
                order.TotalAmount = 0;
            }

            await _unitOfWork.Orders.AddAsync(order);
            await _unitOfWork.CompleteAsync();

            // Atualiza pontos do Programa de Fidelidade
            var loyalty = await _unitOfWork.Loyalties.GetByUserIdAsync(userId);
            if (loyalty == null)
            {
                loyalty = new LoyaltyProgram
                {
                    UserId = userId,
                    Points = 0,
                    Tier = Domain.Enums.LoyaltyTier.Bronze,
                    CashbackBalance = 0m
                };
                await _unitOfWork.Loyalties.AddAsync(loyalty);
                await _unitOfWork.CompleteAsync();
            }

            loyalty.AddPoints(order.TotalAmount);
            _unitOfWork.Loyalties.Update(loyalty);
            await _unitOfWork.CompleteAsync();

            // Publica o evento assíncrono via RabbitMQ
            try
            {
                var @event = new OrderCreatedEvent
                {
                    OrderId = order.Id,
                    UserId = userId,
                    TotalAmount = order.TotalAmount,
                    PaymentMethod = order.PaymentMethod,
                    CreatedAt = order.CreatedAt,
                    Items = order.Items.Select(oi => new OrderCreatedItem
                    {
                        ProductId = oi.ProductId,
                        Quantity = oi.Quantity,
                        Price = oi.Price
                    }).ToList()
                };

                await _eventBus.PublishAsync(@event);
            }
            catch (Exception)
            {
                // Em um ambiente de produção real, faríamos fallback ou logaríamos o erro sem quebrar a transação de banco.
                // Mas para o MVP, vamos deixar passar se o RabbitMQ não estiver acessível localmente durante testes manuais rápidos.
            }

            return _mapper.Map<OrderDto>(order);
        }
    }
}
