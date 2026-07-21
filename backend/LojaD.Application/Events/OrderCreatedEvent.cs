using System;
using System.Collections.Generic;

namespace LojaD.Application.Events
{
    public class OrderCreatedEvent
    {
        public Guid OrderId { get; set; }
        public Guid UserId { get; set; }
        public decimal TotalAmount { get; set; }
        public string PaymentMethod { get; set; } = string.Empty;
        public List<OrderCreatedItem> Items { get; set; } = new();
        public DateTime CreatedAt { get; set; }
    }

    public class OrderCreatedItem
    {
        public Guid ProductId { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
    }
}
