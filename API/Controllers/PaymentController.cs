using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.DTOs.GHN.fee;
using API.DTOs.GHN.Order;
using API.DTOs.Order;
using API.DTOs.ProductDTOs;
using API.DTOs.UserDTOs;
using API.DTOs.VnPay;
using API.Entities.EntitiesProduct;
using API.EntitiesOrder;
using API.Extensions;
using API.Fake_api;
using API.Interfaces;
using API.Services;
using API.Static;
using AutoMapper;
using EntitiesOrder;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using VNPAY.NET;
using VNPAY.NET.Enums;
using VNPAY.NET.Models;
using VNPAY.NET.Utilities;
using JsonSerializer = System.Text.Json.JsonSerializer;

namespace API.Controllers;

public class PaymentController : BaseApiController
{
    private readonly IUnitOfWork _uow;
    private readonly IMapper _mapper;
    private readonly IGhnService _ghnService;
    private readonly IVnpay _vnpay;
    private readonly IConfiguration _configuration;

    public PaymentController(IUnitOfWork uow, IMapper mapper, IGhnService ghnService, IVnpay vnpay,
        IConfiguration configuration)
    {
        _uow = uow;
        _mapper = mapper;
        _ghnService = ghnService;
        _vnpay = vnpay;
        _configuration = configuration;

        // Khởi tạo VnPay với các giá trị cần thiết
        _vnpay.Initialize(
            _configuration["VnPay:TmnCode"],
            _configuration["VnPay:HashSecret"],
            _configuration["VnPay:BaseUrl"],
            _configuration["VnPay:PaymentBackReturnUrl"]);
    }

    [HttpPost]
    public async Task<ActionResult<string>> CheckOut(CheckOutDto model)
    {
        var userWithMainAddress = await _uow.UserRepository.GetUserMainDeliveryAddressAsync(User.GetUsername());
        var address = userWithMainAddress.DeliveryAddresses.ToList()[0];
        decimal totalPrice = 0;
        var userCartItemsList = new List<UserWithCartItemsDto>();

        #region GetUserWithCartItemsList

        var userid = User.GetUserId();
        var userWithCartItems = await _uow.CartRepository.GetUserWithCartItems(User.GetUserId());

        ICollection<CartItem> cartItems = userWithCartItems.CartItems;

        var cartItemsDto = _mapper.Map<ICollection<CartItemDto>>(cartItems);

        foreach (var item in cartItemsDto)
        {
            if (item?.ProductSKUWithAddressDTO != null)
            {
                string productName =
                    await _uow.ProductRepository.getProductNameBySkuId(item.ProductSKUWithAddressDTO.Id);

                item.ProductName = productName;

                var user = await _uow.ProductRepository.getUserBySkuId(item.ProductSKUWithAddressDTO.Id);


                if (user != null)
                {
                    var userWithMainDeliveryAddress =
                        await _uow.UserRepository.GetUserMainDeliveryAddressAsync(user.UserName);

                    var userWithMainDeliveryAddressDto =
                        _mapper.Map<UserWithDeliveryAddressesDto>(userWithMainDeliveryAddress);

                    item.ProductSKUWithAddressDTO.DeliveryAddressDto =
                        userWithMainDeliveryAddressDto.DeliveryAddresses.FirstOrDefault();

                    var existingUser = userCartItemsList.FirstOrDefault(u => u.UserId == user.Id);

                    if (existingUser == null)
                    {
                        userCartItemsList.Add(new UserWithCartItemsDto
                        {
                            UserId = user.Id,
                            FirstName = user.FirstName,
                            LastName = user.LastName,
                            CartItems = new List<CartItemDto> { item }
                        });
                    }
                    else
                    {
                        existingUser.CartItems.Add(item);
                    }
                }
            }
        }

        #endregion

        var filteredUsers = userCartItemsList
            .Select(user => new UserWithCartItemsDto
            {
                UserId = user.UserId,
                FirstName = user.FirstName,
                LastName = user.LastName,
                CartItems = user.CartItems
                    .Where(cartItem => cartItem.ProductSKUWithAddressDTO != null
                                       && model.OrderItems.Any(c => c.SkuId == cartItem.ProductSKUWithAddressDTO.Id))
                    .ToList()
            })
            .Where(user => user.CartItems.Any()) // Chỉ giữ lại user có giỏ hàng hợp lệ
            .ToList();

        foreach (var user in filteredUsers)
        {
            foreach (var cartItem in user.CartItems)
            {
                totalPrice += (cartItem.Quantity * cartItem.ProductSKUWithAddressDTO.Price);
                var shippingOrder = new ShippingOrderDTO
                {
                    FromDistrictId = cartItem.ProductSKUWithAddressDTO.DeliveryAddressDto.DistrictId,
                    From_ward_code = cartItem.ProductSKUWithAddressDTO.DeliveryAddressDto.WardCode,
                    Service_Type_Id = 2,
                    To_district_id = address.DistrictId,
                    To_ward_code = address.WardCode,
                    Height = cartItem.ProductSKUWithAddressDTO.Height,
                    Length = cartItem.ProductSKUWithAddressDTO.Length,
                    Weight = cartItem.ProductSKUWithAddressDTO.Weight,
                    Width = cartItem.ProductSKUWithAddressDTO.Width,
                    Insurance_value = 0,
                    Cod_failed_amount = 0,
                    Coupon = null
                };
                try
                {
                    var fees = await _ghnService.GetFee(shippingOrder);
                    totalPrice += fees.total;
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

        try
        {
            var ipAddress = NetworkHelper.GetIpAddress(HttpContext); // Lấy địa chỉ IP của thiết bị thực hiện giao dịch

            string items = JsonSerializer.Serialize(model.OrderItems);

            var request = new PaymentRequest()
            {
                PaymentId = DateTime.Now.Ticks,
                Money = (double)totalPrice,
                Description = $"{model.Description}|{User.GetUserId()}|{items}", // Ghép chuỗi SKU
                IpAddress = ipAddress,
                BankCode = BankCode.ANY, // Tùy chọn. Mặc định là tất cả phương thức giao dịch
                CreatedDate = DateTime.Now, // Tùy chọn. Mặc định là thời điểm hiện tại
                Currency = Currency.VND, // Tùy chọn. Mặc định là VND (Việt Nam đồng)
                Language = DisplayLanguage.Vietnamese // Tùy chọn. Mặc định là tiếng Việt
            };

            var paymentUrl = _vnpay.GetPaymentUrl(request);

            return Created(paymentUrl, paymentUrl);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }


    [HttpGet("Callback")]
    public async Task<IActionResult> PaymentCallBack()
    {
        if (Request.QueryString.HasValue)
        {
            var paymentResult = _vnpay.GetPaymentResult(Request.Query);
            var resultDescription =
                $"{paymentResult.PaymentResponse.Description}. {paymentResult.TransactionStatus.Description}.";

            if (paymentResult.IsSuccess)
            {
                var parts = paymentResult.Description.Split('|');
                var description = parts[0];
                var itemsRaw = parts.Length > 1 ? parts[2] : "";
                var userId = int.Parse(parts[1]);

                List<OrderItemDto> items = JsonSerializer.Deserialize<List<OrderItemDto>>(itemsRaw);
                

                // handle delete item's cart and change quantity of products


                var userWithCartItems = await _uow.CartRepository.GetUserWithCartItems(userId);

                var cartItems = await _uow.UserRepository.GetCartItems();

                var userWithAddress = await _uow.UserRepository.GetUserMainDeliveryAddressByIdAsync(userId);


                var userCartItemsList = new List<UserWithCartItemsDto>();
                
                // add payment
                var payment = new Payment()
                {
                    PaymentId = paymentResult.PaymentId,
                    TransactionId = paymentResult.VnpayTransactionId,
                    TimeStamp = paymentResult.Timestamp,
                    PaymentMethod = paymentResult.PaymentMethod,
                    BankCode = paymentResult.BankingInfor.BankCode,
                };
//
                _uow.OrderRepository.AddPayment(payment);

                #region GetUserWithCartItemsList

                ICollection<CartItem> cartItemss = userWithCartItems.CartItems;

                var cartItemsDto = _mapper.Map<ICollection<CartItemDto>>(cartItemss);

                foreach (var item in cartItemsDto)
                { 
                    if (item?.ProductSKUWithAddressDTO != null)
                    {
                        string productName =
                            await _uow.ProductRepository.getProductNameBySkuId(item.ProductSKUWithAddressDTO.Id);

                        item.ProductName = productName;

                        var user = await _uow.ProductRepository.getUserBySkuId(item.ProductSKUWithAddressDTO.Id);


                        if (user != null)
                        {
                            var userWithMainDeliveryAddress =
                                await _uow.UserRepository.GetUserMainDeliveryAddressAsync(user.UserName);

                            var userWithMainDeliveryAddressDto =
                                _mapper.Map<UserWithDeliveryAddressesDto>(userWithMainDeliveryAddress);

                            item.ProductSKUWithAddressDTO.DeliveryAddressDto =
                                userWithMainDeliveryAddressDto.DeliveryAddresses.FirstOrDefault();

                            var existingUser = userCartItemsList.FirstOrDefault(u => u.UserId == user.Id);

                            if (existingUser == null)
                            {
                                userCartItemsList.Add(new UserWithCartItemsDto
                                {
                                    UserId = user.Id,
                                    FirstName = user.FirstName,
                                    LastName = user.LastName,
                                    CartItems = new List<CartItemDto> { item }
                                });
                            }
                            else
                            {
                                existingUser.CartItems.Add(item);
                            }
                        }
                    }
                }

                #endregion

                var filteredUsers = userCartItemsList
                    .Select(user => new UserWithCartItemsDto
                    {
                        UserId = user.UserId,
                        FirstName = user.FirstName,
                        LastName = user.LastName,
                        CartItems = user.CartItems
                            .Where(cartItem => cartItem.ProductSKUWithAddressDTO != null
                                               && items.Any(c =>
                                                   c.SkuId == cartItem.ProductSKUWithAddressDTO.Id))
                            .ToList()
                    })
                    .Where(user => user.CartItems.Any()) // Chỉ giữ lại user có giỏ hàng hợp lệ
                    .ToList();

                // create order ghn

                foreach (var user in filteredUsers)
                {
                    var height = 0;
                    var weight = 0;
                    var length = 0;
                    var width = 0;

                    var cod = 0;

                    List<ItemDto> itemDtos = new List<ItemDto>();
                    
                    foreach (var cartItem in user.CartItems)
                    {
                        
                        var itemDto = new ItemDto
                        {
                            Name = cartItem.ProductName,
                            Quantity = cartItem.Quantity,
                            Length = cartItem.ProductSKUWithAddressDTO.Length,
                            Width = cartItem.ProductSKUWithAddressDTO.Width,
                            Height = cartItem.ProductSKUWithAddressDTO.Height,
                            Weight = cartItem.ProductSKUWithAddressDTO.Weight,
                            Category = new OrderCategory
                            {
                                Level1 = $"{cartItem.ProductSKUWithAddressDTO.Id}|{cartItem.ProductSKUWithAddressDTO.Type}",
                                Level2 = cartItem.ProductSKUWithAddressDTO.Photos.Find(p => p.isMain)?.Url ?? "",
                                Level3 = ((int)cartItem.ProductSKUWithAddressDTO.Price).ToString()

                            }
                        };

                        height += cartItem.ProductSKUWithAddressDTO.Height;
                        width += cartItem.ProductSKUWithAddressDTO.Width;
                        height += cartItem.ProductSKUWithAddressDTO.Height;
                        weight += cartItem.ProductSKUWithAddressDTO.Weight;

                        cod += cartItem.Quantity * Convert.ToInt32(cartItem.ProductSKUWithAddressDTO.Price);
                        
                        itemDtos.Add(itemDto);
                        if (cartItem == user.CartItems.Last())
                        {
                            var buyer = await _uow.UserRepository.GetUserBySkuId(cartItem.ProductSKUWithAddressDTO.Id);
                            // call api create order ghn
                            var createOrder = new CreateOrderDto
                            {
                                Payment_type_id = 2,
                                Note = buyer.Id.ToString(),
                                Required_note = "KHONGCHOXEMHANG",
                                From_name = buyer.FirstName + buyer.LastName,
                                From_phone = cartItem.ProductSKUWithAddressDTO.DeliveryAddressDto.PhoneNumber,
                                From_address = cartItem.ProductSKUWithAddressDTO.DeliveryAddressDto.AddressDescription,
                                From_ward_name = cartItem.ProductSKUWithAddressDTO.DeliveryAddressDto.WardName,
                                From_district_name = cartItem.ProductSKUWithAddressDTO.DeliveryAddressDto.DistrictName,
                                From_province_name = cartItem.ProductSKUWithAddressDTO.DeliveryAddressDto.ProvinceName,
                                To_name = userWithAddress.FirstName + userWithAddress.LastName,
                                To_phone = userWithAddress.DeliveryAddresses.ToList()[0].PhoneNumber,
                                To_address = userWithAddress.DeliveryAddresses.ToList()[0].AddressDescription,
                                To_ward_code = userWithAddress.DeliveryAddresses.ToList()[0].WardCode,
                                To_district_id = userWithAddress.DeliveryAddresses.ToList()[0].DistrictId,
                                Cod_amount = cod,
                                Content = description,
                                Weight = weight,
                                Length = length,
                                Width = width,
                                Height = height,
                                Service_id = 0,
                                Service_type_id = 2,
                                Coupon = null,
                                Pick_shift = new List<int> { 2 },
                                Items = itemDtos
                            };
                            var test = JsonConvert.SerializeObject(createOrder, Formatting.Indented);
                            
                             OrderDto orderDto = await _ghnService.CreateOrder(createOrder);
                           //  OrderDto orderDto = await _ghnService.CreateOrderFake();
                            itemDtos.Clear();
                            
                            //Add Order
                            var order = new Order()
                            {
                                Description = description,
                                Status = OrderStatus.Pending,
                                CreatedAt = DateTime.UtcNow,
                                GhnOrderCode = orderDto.Order_code,
                                PaymentId = payment.PaymentId,
                                UserId = userId
                            };

                            order.Id = new Guid();

                            _uow.OrderRepository.AddOrder(order);
                            
                            //after call api set:
                            height = 0;
                            weight = 0;
                            length = 0;
                            width = 0;
                            cod = 0;
                        }
                        else
                        {
                            height += cartItem.ProductSKUWithAddressDTO.Height;
                            weight += cartItem.ProductSKUWithAddressDTO.Weight;
                            length += cartItem.ProductSKUWithAddressDTO.Length;
                            width += cartItem.ProductSKUWithAddressDTO.Width;
                        }
                    }
                }

                // ---------------


                foreach (var item in items)
                {
                    // remove item in cart -bug-
                    var skuCartItem =
                        userWithCartItems.CartItems.FirstOrDefault(x => x.AppUserId == userId && x.SkuId == item.SkuId);

                    userWithCartItems.CartItems.Remove(skuCartItem);

                    // update quantity in products

                    var sku = await _uow.ProductRepository.GetProductSKUByIdAsync(item.SkuId);
                    // decrease quantity

                    if (sku.Quantity < skuCartItem!.Quantity)
                    {
                        // Hoàn tiền;
                        return BadRequest("đặt hàng không thành công do số lượng hàng trong giỏ của bạn lớn hơn số sản phẩm có sẵn");
                    }
                    else
                    {
                        sku.Quantity -= skuCartItem.Quantity;
                        _uow.ProductRepository.UpdateProductSKU(sku);
                    }

                    // decrease quantity in all of cartitems's users
                    var cartItem = cartItems.Find(c => c.SkuId == item.SkuId);
                    cartItem.Quantity -= item.Quantity;
                }

                if (await _uow.Complete())
                {
                    
                    return Ok(new
                    {
                        Message = "Thanh toán thành công",
                        Description = description,
                        SkuIds = items,
                    });
                }

                // Hoàn tiền -> 
                return BadRequest("Lỗi thanh toán không thành công");
            }

            return BadRequest(resultDescription);
        }

        return NotFound("Không tìm thấy thông tin thanh toán.");


        //   return Redirect("https://localhost:4200/product/product-list");
    }
    [HttpGet("create/fake")]
    public IActionResult GetFakeOrder()
    {
        var response = new OrderResponse
        {
            code = 200,
            code_message_value = "",
            message = "Success",
            message_display = "Tạo đơn hàng thành công. Mã đơn hàng: GYQXV6HG",
            data = new OrderData
            {
                order_code = "GYQ89XQU",
                sort_code = "290-A-04-A3",
                trans_type = "truck",
                ward_encode = "",
                district_encode = "",
                fee = new Fee
                {
                    main_service = 29000,
                    insurance = 0,
                    cod_fee = 0,
                    station_do = 0,
                    station_pu = 0,
                    @return = 0,
                    r2s = 0,
                    return_again = 0,
                    coupon = 0,
                    document_return = 0,
                    double_check = 0,
                    double_check_deliver = 0,
                    pick_remote_areas_fee = 0,
                    deliver_remote_areas_fee = 0,
                    pick_remote_areas_fee_return = 0,
                    deliver_remote_areas_fee_return = 0,
                    cod_failed_fee = 0
                },
                total_fee = 29000,
                expected_delivery_time = "2025-04-12T16:59:59Z",
                operation_partner = ""
            }
        };


        return Ok(response);
    }
}