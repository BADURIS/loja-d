using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using MediatR;
using LojaD.Application.DTOs;
using LojaD.Application.Interfaces;
using LojaD.Domain.Entities;
using LojaD.Domain.Repositories;

namespace LojaD.Application.Queries
{
    // Listagem com Filtros e Cache
    public record GetProductsQuery(
        string? CategorySlug = null,
        decimal? MinPrice = null,
        decimal? MaxPrice = null,
        string? Size = null,
        string? Color = null,
        string? SortBy = null
    ) : IRequest<IEnumerable<ProductDto>>;

    public class GetProductsQueryHandler : IRequestHandler<GetProductsQuery, IEnumerable<ProductDto>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly ICacheService _cacheService;

        public GetProductsQueryHandler(IUnitOfWork unitOfWork, IMapper mapper, ICacheService cacheService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _cacheService = cacheService;
        }

        public async Task<IEnumerable<ProductDto>> Handle(GetProductsQuery query, CancellationToken cancellationToken)
        {
            // Cria uma chave de cache baseada nos parâmetros do filtro
            var cacheKey = $"products_{query.CategorySlug}_{query.MinPrice}_{query.MaxPrice}_{query.Size}_{query.Color}_{query.SortBy}";

            try
            {
                var cachedProducts = await _cacheService.GetAsync<List<ProductDto>>(cacheKey);
                if (cachedProducts != null)
                {
                    return cachedProducts;
                }
            }
            catch (Exception)
            {
                // Em caso de falha de conexão do Redis local, não travamos o e-commerce. Fazemos fallback para o banco.
            }

            var products = await _unitOfWork.Products.GetFilteredProductsAsync(
                query.CategorySlug,
                query.MinPrice,
                query.MaxPrice,
                query.Size,
                query.Color,
                query.SortBy
            );

            var productDtos = _mapper.Map<IEnumerable<ProductDto>>(products).ToList();

            try
            {
                // Cache de 5 minutos
                await _cacheService.SetAsync(cacheKey, productDtos, TimeSpan.FromMinutes(5));
            }
            catch (Exception)
            {
                // Ignorar erro do Redis local
            }

            return productDtos;
        }
    }

    // Detalhes do Produto por ID (com avaliações e média)
    public record GetProductByIdQuery(Guid Id) : IRequest<ProductDetailDto?>;

    public class GetProductByIdQueryHandler : IRequestHandler<GetProductByIdQuery, ProductDetailDto?>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public GetProductByIdQueryHandler(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<ProductDetailDto?> Handle(GetProductByIdQuery query, CancellationToken cancellationToken)
        {
            var product = await _unitOfWork.Products.GetProductWithDetailsAsync(query.Id);
            if (product == null)
            {
                return null;
            }

            return _mapper.Map<ProductDetailDto>(product);
        }
    }

    // Buscar Produto por SKU / Slug para o Frontend
    public record GetProductBySlugQuery(string Slug) : IRequest<ProductDetailDto?>;

    public class GetProductBySlugQueryHandler : IRequestHandler<GetProductBySlugQuery, ProductDetailDto?>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public GetProductBySlugQueryHandler(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<ProductDetailDto?> Handle(GetProductBySlugQuery query, CancellationToken cancellationToken)
        {
            // O slug no nosso caso pode ser aproximado por busca insensível a maiúsculas no SKU ou no Name formatado.
            // Para maior robustez no MVP, vamos buscar pelo nome aproximado ou SKU
            var products = await _unitOfWork.Products.GetAllAsync();
            var product = products.FirstOrDefault(p => 
                p.Name.ToLower().Replace(" ", "-") == query.Slug.ToLower() ||
                p.SKU.ToLower() == query.Slug.ToLower()
            );

            if (product == null)
            {
                return null;
            }

            // Carrega os detalhes e reviews
            var productWithDetails = await _unitOfWork.Products.GetProductWithDetailsAsync(product.Id);
            return _mapper.Map<ProductDetailDto>(productWithDetails);
        }
    }
}
