using System;
using System.Collections.Generic;
using System.Net.Http;
using System.Net.Http.Json;
using System.Text;
using System.Threading.Tasks;
using API.DTOs.GHN;
using API.DTOs.GHN.fee;
using API.DTOs.GHN.Order;
using API.DTOs.Order;
using API.DTOs.VnPay;
using API.Interfaces;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;

namespace API.Services;

public class GhnService : IGhnService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;

    public GhnService(HttpClient httpClient, IConfiguration configuration)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _httpClient.DefaultRequestHeaders.Add("token", _configuration["GhnAPI:Token"]);
    }

    private async Task<T> SendRequestAsync<T>(HttpMethod method, string url, object requestBody = null) where T : new()
    {
        try
        {
            HttpRequestMessage request = new HttpRequestMessage(method, url);

            // Nếu có request body, serialize nó
            if (requestBody != null)
            {
                string json = JsonConvert.SerializeObject(requestBody);
                request.Content = new StringContent(json, Encoding.UTF8, "application/json");
            }

            var response = await _httpClient.SendAsync(request);
            
            if (!response.IsSuccessStatusCode)
            {
                var errorContent = await response.Content.ReadAsStringAsync();
                throw new Exception($"GHN API HTTP error: {(int)response.StatusCode} - {response.ReasonPhrase}, Content: {errorContent}");
            }

            var result = await response.Content.ReadFromJsonAsync<GhnResponse<T>>();

            if (result?.Code == 200)
            {
                return result.Data ?? new T();
            }
            else
            {
                throw new Exception($"GHN API errors: {result?.Message}");
            }
        }
        catch (Exception ex)
        {
            throw new Exception($"GHN API error: {ex.Message}");
        }
    }


    public async Task<List<DistrictDto>> GetDistrictsByProvinceIdAsync(int provinceId)
    {
        var requestBody = new { province_id = provinceId };
        return await SendRequestAsync<List<DistrictDto>>(HttpMethod.Get,
            "https://online-gateway.ghn.vn/shiip/public-api/master-data/district", requestBody);
    }


    public async Task<List<ProvinceDto>> GetProvincesAsync()
    {
        return await SendRequestAsync<List<ProvinceDto>>(HttpMethod.Get,
            "https://online-gateway.ghn.vn/shiip/public-api/master-data/province");
    }

    public async Task<List<WardDto>> GetWardsByDistrictIdAsync(int districtId)
    {
        var requestBody = new { district_id = districtId };
        return await SendRequestAsync<List<WardDto>>(HttpMethod.Get,
            "https://online-gateway.ghn.vn/shiip/public-api/master-data/ward", requestBody);
    }

    public async Task<FeeDto> GetFee(ShippingOrderDTO shippingOrderDto)
    {
        return await SendRequestAsync<FeeDto>(HttpMethod.Post,
            "https://online-gateway.ghn.vn/shiip/public-api/v2/shipping-order/fee", shippingOrderDto);
    }

    public async Task<OrderDto> CreateOrder(CreateOrderDto createOrderDto)
    {
        return await SendRequestAsync<OrderDto>(HttpMethod.Post,
            "https://online-gateway.ghn.vn/shiip/public-api/v2/shipping-order/create", createOrderDto);
    }
    public async Task<OrderDto> CreateOrderFake()
    {
        return await SendRequestAsync<OrderDto>(HttpMethod.Get,
            "https://localhost:5001/api/payment/create/fake");
    }
    public async Task<OrderDetailGhnReposonse> GetOrderDetail(string orderCode)
    {
        var requestBody = new
        {
            order_code = orderCode
        };

        var jsonContent = new StringContent(
            JsonConvert.SerializeObject(requestBody),
            Encoding.UTF8,
            "application/json"
        );

        var response = await _httpClient.PostAsync(
            "https://online-gateway.ghn.vn/shiip/public-api/v2/shipping-order/detail",
            jsonContent
        );
        
        var result = await response.Content.ReadFromJsonAsync<GhnResponse<OrderDetailGhnReposonse>>();
        
        if (result?.Code == 200)
        {
            return result.Data ?? new OrderDetailGhnReposonse();
        }
        else
        {
            throw new Exception($"GHN API errors: {result?.Message}");
        }
    }
}








