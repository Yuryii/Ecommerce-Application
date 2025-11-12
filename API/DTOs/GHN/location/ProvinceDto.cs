using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace API.DTOs.GHN;

public class ProvinceDto
{
    [JsonPropertyName("ProvinceID")]
    public int Id { get; set; }

    [JsonPropertyName("ProvinceName")]
    public string Name { get; set; }

    [JsonPropertyName("Code")]
    public string ProvinceCode { get; set; }

    [JsonPropertyName("NameExtension")]
    public List<string> NameExtensions { get; set; }
}