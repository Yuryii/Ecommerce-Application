using System;
using System.Collections.Generic;
using System.Net.Http;
using System.Net.Http.Json;
using System.Text;
using System.Threading.Tasks;
using API.DTOs.GHN;
using API.DTOs.GHN.Order;
using API.DTOs.Order;
using API.Extensions;
using API.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using HttpMethod = CloudinaryDotNet.HttpMethod;

namespace API.Controllers;

public class OrderController: BaseApiController
{
    private readonly IUnitOfWork _uow;
    private readonly IGhnService _ghnService;
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;

    public OrderController(IUnitOfWork uow, IGhnService ghnService, HttpClient httpClient, IConfiguration configuration)
    {
        _uow = uow;
        _ghnService = ghnService;
        _httpClient = httpClient;
        _configuration = configuration;
        _httpClient.DefaultRequestHeaders.Add("token", _configuration["GhnAPI:Token"]);
    }

    [HttpGet]
    public async Task<ActionResult<List<OrdersDto>>> getOrders()
    {
        var orders = await _uow.OrderRepository.GetOrdersByUserId(User.GetUserId());
        
        List<OrdersDto> ordersDto = new List<OrdersDto>();

        foreach (var order in orders)
        {
            //-----------
            var requestBody = new
            {
                order_code = order.GhnOrderCode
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

            OrderDetailGhnReposonse orderDetailGhnReposonse = new OrderDetailGhnReposonse();
            if (result?.Code == 200)
            {
                orderDetailGhnReposonse = result.Data;
            }
            else
            {
                throw new Exception($"GHN API errors: {result?.Message}");
            }
            
            OrdersDto orderDto = new OrdersDto()
            {
                GhnCode = order.GhnOrderCode,
                Status = orderDetailGhnReposonse.Status,
                OrderItemDtos = orderDetailGhnReposonse.Items,
                Note = orderDetailGhnReposonse.Note
            };
            
            ordersDto.Add(orderDto);
        }

        return ordersDto;
    }
    
    [HttpGet("{GhnCode}")]
    public async Task<ActionResult<OrderDetailDto>> getOrderDetail([FromRoute] string ghnCode)
    {
            var requestBody = new
            {
                order_code = ghnCode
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
        
            var result = await response.Content.ReadFromJsonAsync<GhnResponse<OrderDetailDto>>();

            OrderDetailDto orderDetailDto = new OrderDetailDto();
        
             
            if (result?.Code == 200)
            {
                orderDetailDto = result.Data;
                
                orderDetailDto.GhnCode = ghnCode;

                var payment = await _uow.OrderRepository.GetPaymentByGhnCode(ghnCode);

                orderDetailDto.PaymentMethod = payment.PaymentMethod;
                
                orderDetailDto.BankCode = payment.BankCode;
                
                return Ok(orderDetailDto);
            }
            else
            {
                return BadRequest($"GHN API errors: {result?.Message}");
            }
            
    }
    
}