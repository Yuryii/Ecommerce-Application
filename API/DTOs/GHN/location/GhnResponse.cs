using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace API.DTOs.GHN;

public class GhnResponse<T>
{
    [JsonPropertyName("code")]
    public int Code { get; set; }
    
    [JsonPropertyName("message")]
    public string Message { get; set; }
    
    [JsonPropertyName("data")]
    public T Data { get; set; }
}