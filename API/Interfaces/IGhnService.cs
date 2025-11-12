using System.Collections.Generic;
using System.Threading.Tasks;
using API.DTOs.GHN;
using API.DTOs.GHN.fee;
using API.DTOs.GHN.Order;
using API.DTOs.Order;

namespace API.Interfaces;

public interface IGhnService
{
    Task<List<ProvinceDto>> GetProvincesAsync();
    Task<List<DistrictDto>> GetDistrictsByProvinceIdAsync(int provinceId);
    Task<List<WardDto>> GetWardsByDistrictIdAsync(int districtId);
    Task<FeeDto> GetFee(ShippingOrderDTO shippingOrderDto);
    Task<OrderDto> CreateOrder(CreateOrderDto createOrderDto);
    Task<OrderDto> CreateOrderFake();
    Task<OrderDetailGhnReposonse> GetOrderDetail(string orderCode);
}