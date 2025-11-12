using System;
using System.Collections.Generic;
using System.Net.Http;
using System.Text.Json;
using System.Threading.Tasks;
using API.DTOs.GHN;
using API.DTOs.GHN.fee;
using API.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;

namespace API.Controllers;

public class GhnController : BaseApiController
{
    private readonly IGhnService _ghnService;

    public GhnController(IGhnService ghnService)
    {
        _ghnService = ghnService;
    }

    [HttpGet("Provinces")]
    public async Task<IActionResult> GetProvinces()
    {
        try
        {
            var provinces = await _ghnService.GetProvincesAsync();
            return Ok(provinces);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }
    
    [HttpGet("districts")]
    public async Task<IActionResult> GetDistricts([FromQuery] int provinceId) 
    {
        try
        {
            var districts = await _ghnService.GetDistrictsByProvinceIdAsync(provinceId);
            return Ok(districts);
        }
        catch (Exception ex) when (ex.Message.Contains("401"))
        {
            return StatusCode(401, "Unauthorized: Invalid or expired GHN API token.");
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }
    
    [HttpGet("wards")]
    public async Task<IActionResult> GetWards([FromQuery] int districtId) 
    {
        try
        {
            var wards = await _ghnService.GetWardsByDistrictIdAsync(districtId);
            return Ok(wards);
        }
        catch (Exception ex) when (ex.Message.Contains("401"))
        {
            return StatusCode(401, "Unauthorized: Invalid or expired GHN API token.");
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }
    
    [HttpPost("shipping-order/fee")]
    public async Task<IActionResult> GetFee([FromBody] ShippingOrderDTO shippingOrderDto) 
    {
        try
        {
            var fees = await _ghnService.GetFee(shippingOrderDto);
            return Ok(fees);
        }
        catch (Exception ex) when (ex.Message.Contains("401"))
        {
            return StatusCode(401, "Unauthorized: Invalid or expired GHN API token.");
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

}