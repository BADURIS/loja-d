using System;
using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using StackExchange.Redis;
using RabbitMQ.Client;
using FluentValidation;
using LojaD.Application.Interfaces;
using LojaD.Application.Mappers;
using LojaD.Domain.Repositories;
using LojaD.Infrastructure.Data;
using LojaD.Infrastructure.Repositories;
using LojaD.Infrastructure.Security;
using LojaD.Infrastructure.Services;
using LojaD.API.Middlewares;

var builder = WebApplication.CreateBuilder(args);

// 1. Configuração do Banco de Dados PostgreSQL
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") 
                      ?? "Host=localhost;Port=5432;Database=auradb;Username=aura_admin;Password=AuraSecurePassword2026!";
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

// 2. Resiliência e Injeção do Redis
var redisConnectionString = builder.Configuration["Redis:ConnectionString"] ?? "localhost:6379";
try
{
    var redisOptions = ConfigurationOptions.Parse(redisConnectionString);
    redisOptions.ConnectTimeout = 2000; // 2 segundos de timeout
    redisOptions.AbortOnConnectFail = false;
    
    var multiplexer = ConnectionMultiplexer.Connect(redisOptions);
    builder.Services.AddSingleton<IConnectionMultiplexer>(multiplexer);
    builder.Services.AddScoped<ICacheService, CacheService>();
}
catch (Exception ex)
{
    Console.WriteLine($"[AVISO] Não foi possível conectar ao Redis ({redisConnectionString}): {ex.Message}. Utilizando Fallback em Memória.");
    builder.Services.AddSingleton<ICacheService, InMemoryCacheService>();
}

// 3. Resiliência e Injeção do RabbitMQ
var rabbitMqHost = builder.Configuration["RabbitMQ:Host"] ?? "localhost";
var rabbitMqUser = builder.Configuration["RabbitMQ:Username"] ?? "aura_guest";
var rabbitMqPass = builder.Configuration["RabbitMQ:Password"] ?? "AuraGuestPass2026!";
try
{
    var factory = new ConnectionFactory
    {
        HostName = rabbitMqHost,
        UserName = rabbitMqUser,
        Password = rabbitMqPass,
        RequestedConnectionTimeout = TimeSpan.FromSeconds(2)
    };
    var connection = factory.CreateConnection();
    builder.Services.AddSingleton<IConnection>(connection);
    builder.Services.AddScoped<IEventBus, RabbitMQEventBus>();
}
catch (Exception ex)
{
    Console.WriteLine($"[AVISO] Não foi possível conectar ao RabbitMQ ({rabbitMqHost}): {ex.Message}. Utilizando Fallback em Memória.");
    builder.Services.AddScoped<IEventBus, InMemoryEventBus>();
}

// 4. Injeção de Repositórios & Segurança
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
builder.Services.AddScoped<IJwtProvider, JwtProvider>();

// 5. Configuração do MediatR, AutoMapper e FluentValidation
var applicationAssembly = typeof(MappingProfile).Assembly;
builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(applicationAssembly));
builder.Services.AddAutoMapper(applicationAssembly);
builder.Services.AddValidatorsFromAssembly(applicationAssembly);

// 6. Configuração de Autenticação JWT
var jwtSecret = builder.Configuration["JWT:Secret"] ?? "AuraHauteCoutureSuperSecretKey2026SecureLong!";
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = false,
        ValidateAudience = false,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
        ClockSkew = TimeSpan.Zero
    };
});

builder.Services.AddAuthorization();

// 7. Configuração de CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("CorsPolicy", policy =>
    {
        policy.WithOrigins("http://localhost:3000") // Origem do Frontend
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials(); // Permitir cookies
    });
});

// 8. Configuração de Rate Limiting
builder.Services.AddRateLimiter(options =>
{
    options.AddFixedWindowLimiter("strict", opt =>
    {
        opt.PermitLimit = 5; // 5 requisições
        opt.Window = TimeSpan.FromMinutes(1); // por minuto
        opt.QueueLimit = 0;
        opt.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// 9. Configuração do Swagger com JWT Bearer
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Aura Haute Couture API",
        Version = "v1",
        Description = "API do e-commerce feminino premium Aura"
    });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Insira o token JWT neste formato: Bearer {seu_token}"
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// Executa Migrations e Seed Inicial
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<AppDbContext>();
        await DbContextSeed.SeedAsync(context);
        Console.WriteLine("[DbContext] Banco de dados inicializado e populado com sucesso.");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"[ERRO] Falha ao rodar o seed do banco: {ex.Message}");
    }
}

// Configuração do Pipeline HTTP
app.UseMiddleware<ExceptionHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Aura API v1");
    });
}

app.UseCors("CorsPolicy");
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

app.MapControllers();

app.Run();
