using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace API.DTOs.GHN;

public class DistrictDto
{
    [JsonPropertyName("ProvinceID")]
    public int ProvinceId { get; set; }
    
    [JsonPropertyName("DistrictID")]
    public int Id { get; set; }

    [JsonPropertyName("DistrictName")]
    public string Name { get; set; }

    [JsonPropertyName("Code")]
    public string DistrictCode { get; set; }

    [JsonPropertyName("NameExtension")]
    public List<string> NameExtensions { get; set; }
}