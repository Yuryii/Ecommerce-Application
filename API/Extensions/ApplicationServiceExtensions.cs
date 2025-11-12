using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.Data;
using API.Data.Repositories;
using API.Helpers;
using API.Interfaces;
using API.Services;
using API.SignalR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using VNPAY.NET;
namespace API.Extensions
{
    public static class ApplicationServiceExtensions
    {
        public static IServiceCollection AddApplicationServices(this IServiceCollection services,IConfiguration config)
        {
            
            var environment = config.GetValue<string>("ASPNETCORE_ENVIRONMENT");

            Console.WriteLine($"Current Environment: {environment}");

            if (environment == "Development")
            {
                services.AddDbContext<DataContext>(opt =>
                    opt.UseSqlite(config.GetConnectionString("DefaultConnection")));
            }
            else
            {
                services.AddDbContext<DataContext>(opt =>
                    opt.UseSqlServer(config.GetConnectionString("DefaultConnection")));
            }

            services.AddCors();
            services.AddScoped<ITokenService, TokenService>();
            services.AddAutoMapper(AppDomain.CurrentDomain.GetAssemblies());
            services.Configure<CloudinarySettings>(config.GetSection("CloudinarySettings"));
            services.AddScoped<IPhotoService, PhotoService>();
            services.AddScoped<IUnitOfWork, UnitOfWork>();
            services.AddHttpClient<IGhnService, GhnService>();
            services.AddSignalR();
            services.AddSingleton<PresenceTracker>();
            services.AddScoped<IVnpay, Vnpay>();
            //services.AddSingleton<IVnPayService, VnPayService>();
            services.AddScoped<IOrderRepository, OrderRepository>();
            return services;
        }
    }
}