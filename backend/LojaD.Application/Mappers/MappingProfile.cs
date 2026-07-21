using System;
using System.Linq;
using AutoMapper;
using LojaD.Application.DTOs;
using LojaD.Domain.Entities;

namespace LojaD.Application.Mappers
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            CreateMap<User, UserDto>().ReverseMap();

            CreateMap<Category, CategoryDto>();

            CreateMap<Product, ProductDto>()
                .ForMember(dest => dest.Sizes, opt => opt.MapFrom(src => 
                    src.Sizes.Split(new[] { ',' }, StringSplitOptions.RemoveEmptyEntries).Select(s => s.Trim()).ToList()))
                .ForMember(dest => dest.Colors, opt => opt.MapFrom(src => 
                    src.Colors.Split(new[] { ',' }, StringSplitOptions.RemoveEmptyEntries).Select(s => s.Trim()).ToList()));

            CreateMap<Product, ProductDetailDto>()
                .ForMember(dest => dest.Sizes, opt => opt.MapFrom(src => 
                    src.Sizes.Split(new[] { ',' }, StringSplitOptions.RemoveEmptyEntries).Select(s => s.Trim()).ToList()))
                .ForMember(dest => dest.Colors, opt => opt.MapFrom(src => 
                    src.Colors.Split(new[] { ',' }, StringSplitOptions.RemoveEmptyEntries).Select(s => s.Trim()).ToList()))
                .ForMember(dest => dest.AverageRating, opt => opt.MapFrom(src => 
                    src.Reviews.Any() ? src.Reviews.Average(r => r.Rating) : 5.0));

            CreateMap<Review, ReviewDto>();

            CreateMap<OrderItem, OrderItemDto>()
                .ForMember(dest => dest.ProductName, opt => opt.MapFrom(src => src.Product != null ? src.Product.Name : string.Empty))
                .ForMember(dest => dest.ProductImageUrl, opt => opt.MapFrom(src => src.Product != null ? src.Product.ImageUrl : string.Empty));

            CreateMap<Order, OrderDto>()
                .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()));

            CreateMap<LoyaltyProgram, LoyaltyDto>()
                .ForMember(dest => dest.Tier, opt => opt.MapFrom(src => src.Tier.ToString()));
        }
    }
}
