using System;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using RabbitMQ.Client;
using LojaD.Application.Interfaces;

namespace LojaD.Infrastructure.Services
{
    public class RabbitMQEventBus : IEventBus
    {
        private readonly IConnection _connection;

        public RabbitMQEventBus(IConnection connection)
        {
            _connection = connection;
        }

        public Task PublishAsync<T>(T @event) where T : class
        {
            using var channel = _connection.CreateModel();
            
            var queueName = typeof(T).Name;
            
            channel.QueueDeclare(
                queue: queueName,
                durable: true,
                exclusive: false,
                autoDelete: false,
                arguments: null
            );

            var json = JsonSerializer.Serialize(@event);
            var body = Encoding.UTF8.GetBytes(json);

            var properties = channel.CreateBasicProperties();
            properties.Persistent = true;

            channel.BasicPublish(
                exchange: string.Empty,
                routingKey: queueName,
                basicProperties: properties,
                body: body
            );

            return Task.CompletedTask;
        }
    }
}
