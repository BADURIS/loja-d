using System;
using System.Collections.Generic;
using LojaD.Domain.Enums;

namespace LojaD.Domain.Entities
{
    public class Order : BaseEntity
    {
        public Guid UserId { get; set; }
        public User? User { get; set; }

        public OrderStatus Status { get; set; } = OrderStatus.Pending;
        
        public decimal TotalAmount { get; set; }
        public decimal ShippingFee { get; set; }
        public string PaymentMethod { get; set; } = string.Empty; // Pix, Card, Boleto

        // Endereço de Entrega
        public string ShippingStreet { get; set; } = string.Empty;
        public string ShippingCity { get; set; } = string.Empty;
        public string ShippingState { get; set; } = string.Empty;
        public string ShippingZipCode { get; set; } = string.Empty;

        // Cupom utilizado
        public string? CouponCode { get; set; }
        public decimal DiscountAmount { get; set; }

        public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
    }
}
