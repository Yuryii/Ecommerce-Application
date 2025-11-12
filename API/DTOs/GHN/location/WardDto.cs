using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace API.DTOs.GHN;

public class WardDto
{
    [JsonPropertyName("DistrictID")]
    public int Id { get; set; }

    [JsonPropertyName("WardName")]
    public string Name { get; set; }

    [JsonPropertyName("WardCode")]
    public string WardCode { get; set; }

    [JsonPropertyName("NameExtension")]
    public List<string> NameExtensions { get; set; }
}