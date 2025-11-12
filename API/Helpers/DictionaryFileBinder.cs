using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace API.Helpers
{

public class DictionaryFileBinder : IModelBinder
{
    public Task BindModelAsync(ModelBindingContext bindingContext)
    {
        var result = new Dictionary<string, List<IFormFile>>();

        var form = bindingContext.HttpContext.Request.Form;
        foreach (var key in form.Files.Select(f => f.Name).Distinct())
        {
            result[key] = form.Files.Where(f => f.Name == key).ToList();
        }

        bindingContext.Result = ModelBindingResult.Success(result);
        return Task.CompletedTask;  
    }
}

}