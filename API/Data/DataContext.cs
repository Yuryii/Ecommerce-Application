using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.Entities;
using API.Entities.EntitiesProduct;
using API.Entities.EntitiesUser;
using API.EntitiesOrder;
using EntitiesOrder;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace API.Data
{
    // IdentityDbContext - bình thường, mở rộng - generic <>
    public class DataContext : IdentityDbContext<AppUser, AppRole, int,
        IdentityUserClaim<int>, AppUserRole, IdentityUserLogin<int>,
        IdentityRoleClaim<int>, IdentityUserToken<int>>
    {
        public DataContext(DbContextOptions options) : base(options)
        {
        }
        //Products Entities
        public DbSet<Product> Products { get; set; }
        public DbSet<ProductSKU> ProductSKUs { get; set; }
        public DbSet<ProductCategory> ProductCategories { get; set; }
        public DbSet<ProductPhoto> ProductPhotos { get; set; }
        public DbSet<FollowShop> Follows {get; set;}

        public DbSet<ReviewShop> ReviewShops {get; set;}
        public DbSet<Message> Messages { get; set; }
        public DbSet<Group> Groups { get; set; }
        public DbSet<Connection> Connections { get; set; }

        public DbSet<Order> Orders { get; set; }
        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<Payment> Payments { get; set; }
        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            builder.Entity<AppUser>()
                .HasMany(ur => ur.UserRoles)
                .WithOne(u => u.User)
                .HasForeignKey(ur => ur.UserId)
                .IsRequired();

            builder.Entity<AppRole>()
                .HasMany(ur => ur.UserRoles)
                .WithOne(r => r.Role)
                .HasForeignKey(ur => ur.RoleId)
                .IsRequired();


            builder.Entity<Product>()
                .HasKey(p => p.Id);

            builder.Entity<ProductSKU>()
                .HasKey(p => p.Id);

            builder.Entity<ProductCategory>()
                .HasKey(p => p.Id);

            builder.Entity<ProductPhoto>()
                .HasKey(p => p.Id);

            builder.Entity<Product>()
                .HasOne(p => p.AppUser)
                .WithMany(u => u.Products)
                .HasForeignKey(p => p.AppUserId)
                .IsRequired();

            builder.Entity<ProductSKU>()
                .HasOne(p => p.Product)
                .WithMany(p => p.ProductSKUs)
                .HasForeignKey(pi => pi.ProductId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<ProductCategory>()
                .HasMany(p => p.Products)
                .WithOne(p => p.ProductCategory)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<ProductPhoto>()
                .HasOne(p => p.ProductSku)
                .WithMany(p => p.ProductPhotos)
                .HasForeignKey(p => p.ProductSkuId)
                .IsRequired();

            builder.Entity<Product>()
                .HasOne(p => p.DeliveryAddress)
                .WithMany()
                .HasForeignKey(p => p.DeliveryAddressId)
                .OnDelete(DeleteBehavior.Restrict);


            builder.Entity<CartItem>()
                .HasKey(c => new { c.AppUserId, c.SkuId }); // Khóa chính kết hợp

            builder.Entity<CartItem>()
                .HasOne(c => c.AppUser)
                .WithMany(u => u.CartItems)
                .HasForeignKey(c => c.AppUserId)
                .OnDelete(DeleteBehavior.Cascade); // Xóa user sẽ xóa giỏ hàng của họ

            builder.Entity<CartItem>()
                .HasOne(c => c.Sku)
                .WithMany(p => p.CartItems)
                .HasForeignKey(c => c.SkuId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<ReviewShop>().HasKey(r => new {r.BuyerId, r.ShopId});

            builder.Entity<ReviewShop>()
                .HasOne(b => b.Buyer)
                .WithMany(s => s.ReviewShops)
                .HasForeignKey(b => b.BuyerId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<FollowShop>()
                .HasKey(k => new { k.UserId, k.ShopId });
            builder.Entity<FollowShop>()
                .HasOne(u => u.User)
                .WithMany(s => s.FollowedShops)
                .HasForeignKey(u => u.UserId)
                .OnDelete(DeleteBehavior.Restrict);
            builder.Entity<FollowShop>()
                .HasOne(s => s.Shop)
                .WithMany(u => u.FollowedbyUsers)
                .HasForeignKey(s => s.ShopId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Message>()
                .HasOne(u => u.Recipient)
                .WithMany(m => m.MessageReceived)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Message>()
                .HasOne(u => u.Sender)
                .WithMany(m => m.MessageSent)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Order>()
                .HasOne(o => o.Payment)
                .WithMany(p => p.Orders)
                .HasForeignKey(o => o.PaymentId)
                .OnDelete(DeleteBehavior.Restrict); // Nếu cần, tránh xóa cascade
        }
    }
}