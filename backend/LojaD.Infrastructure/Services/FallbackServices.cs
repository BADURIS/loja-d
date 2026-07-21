using System;
using System.Collections.Concurrent;
using System.Threading.Tasks;
using LojaD.Application.Interfaces;

namespace LojaD.Infrastructure.Services
{
    // Fallback de Cache em Memória caso o Redis esteja indisponível
    public class InMemoryCacheService : ICacheService
    {
        private static readonly ConcurrentDictionary<string, (object Value, DateTime Expiry)> _cache = new();

        public Task<T?> GetAsync<T>(string key)
        {
            if (_cache.TryGetValue(key, out var item))
            {
                if (item.Expiry > DateTime.UtcNow)
                {
                    return Task.FromResult((T?)item.Value);
                }
                _cache.TryRemove(key, out _);
            }
            return Task.FromResult<T?>(default);
        }

        public Task SetAsync<T>(string key, T value, TimeSpan? expiration = null)
        {
            var expiry = DateTime.UtcNow.Add(expiration ?? TimeSpan.FromMinutes(5));
            if (value != null)
            {
                _cache[key] = (value, expiry);
            }
            return Task.CompletedTask;
        }

        public Task RemoveAsync(string key)
        {
            _cache.TryRemove(key, out _);
            return Task.CompletedTask;
        }
    }

    // Fallback de EventBus em Memória caso o RabbitMQ esteja indisponível
    public class InMemoryEventBus : IEventBus
    {
        public Task PublishAsync<T>(T @event) where T : class
        {
            // Apenas loga no console em desenvolvimento
            Console.WriteLine($"[InMemoryEventBus] Evento publicado localmente: {typeof(T).Name}");
            return Task.CompletedTask;
        }
    }
}
