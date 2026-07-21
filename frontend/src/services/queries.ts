import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";

// Interfaces DTO
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  promotionalPrice: number | null;
  sku: string;
  images: string; // Imagens separadas por vírgula no backend
  stock: number;
  sizes: string;
  colors: string;
  categoryId: string;
  categoryName: string;
  averageRating?: number;
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProductDetail extends Product {
  reviews: Review[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface LoyaltyProgram {
  points: number;
  cashbackBalance: number;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum";
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage?: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  createdAt: string;
  totalAmount: number;
  shippingFee: number;
  discountAmount: number;
  status: "Pending" | "Paid" | "Shipped" | "Delivered" | "Cancelled";
  paymentMethod: string;
  shippingStreet: string;
  shippingCity: string;
  shippingState: string;
  shippingZipCode: string;
  couponCode?: string;
  items: OrderItem[];
}

// 1. Hooks de Catálogo (Produtos & Categorias)
export function useProducts(filters: {
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  sortBy?: string;
}) {
  return useQuery<Product[]>({
    queryKey: ["products", filters],
    queryFn: async () => {
      const response = await api.get("/api/products", { params: filters });
      return response.data;
    },
  });
}

export function useProduct(slug: string) {
  return useQuery<ProductDetail>({
    queryKey: ["product", slug],
    queryFn: async () => {
      const response = await api.get(`/api/products/slug/${slug}`);
      return response.data;
    },
    enabled: !!slug,
  });
}

export function useCategories() {
  return useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const response = await api.get("/api/categories");
      return response.data;
    },
  });
}

// 2. Hooks de Autenticação (Mutations)
export function useLoginMutation() {
  return useMutation({
    mutationFn: async (data: any) => {
      const response = await api.post("/api/auth/login", data);
      return response.data;
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: async (data: any) => {
      const response = await api.post("/api/auth/register", data);
      return response.data;
    },
  });
}

// 3. Hooks de Fidelidade
export function useUserLoyalty(userId?: string) {
  return useQuery<LoyaltyProgram>({
    queryKey: ["loyalty", userId],
    queryFn: async () => {
      const response = await api.get(`/api/loyalty/user/${userId}`);
      return response.data;
    },
    enabled: !!userId,
  });
}

// 4. Hooks de Pedidos (Orders)
export function useCreateOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const response = await api.post("/api/orders", data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["loyalty"] });
    },
  });
}

export function useUserOrders(userId?: string) {
  return useQuery<Order[]>({
    queryKey: ["orders", userId],
    queryFn: async () => {
      const response = await api.get(`/api/orders/user/${userId}`);
      return response.data;
    },
    enabled: !!userId,
  });
}
