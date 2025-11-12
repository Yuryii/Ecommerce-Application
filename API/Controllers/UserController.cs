using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.DTOs;
using API.DTOs.ProductDTOs;
using API.Entities;
using API.DTOs.UserDTOs;
using API.Entities.EntitiesProduct;
using API.Entities.EntitiesUser;
using API.Extensions;
using API.Helpers;
using API.Interfaces;
using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Authorize]
    public class UserController : BaseApiController
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;
        private readonly IPhotoService _photoService;

        public UserController(IUnitOfWork uow, IMapper mapper, IPhotoService photoService)
        {
            _uow = uow;
            _mapper = mapper;
            _photoService = photoService;
        }

        [HttpGet]
        public async Task<ActionResult<PageList<MemberDTO>>> GetUsers([FromQuery] UserParam userParam)
        {
            userParam.CurrentUserName = User.GetUsername();

            var users = await _uow.UserRepository.GetMembersAsync(userParam);

            Response.AddPaginationHeader(new PaginationHeader(users.CurrentPage, users.PageSize,
                users.TotalCount, users.TotalPages));
            return Ok(users);
        }

        [HttpGet("{username}")]
        public async Task<ActionResult<MemberDTO>> GetUser(string username)
        {
            return await _uow.UserRepository.GetMemberAsync(username);
        }
        [HttpGet("get-user/{userid}")]
        public async Task<ActionResult<MemberDetailDTO>> GetUserById(int userid)
        {
            var user = await _uow.UserRepository.GetUserByIdAsync(userid);

            var memberdto = _mapper.Map<MemberDetailDTO>(user);

            memberdto.ProductCount = await _uow.ProductRepository.GetUserProductCount(user.Id);

            return Ok(memberdto);
        }

        [HttpGet("get-memberdetailshorten/{userid}")]
        public async Task<ActionResult<MemberDetailShortenDTO>> GetMemberDetailShorten(int userid)
        {
            var user = await _uow.UserRepository.GetUserByIdAsync(userid);
            var membershortendto = new MemberDetailShortenDTO {
                Id = user.Id,
                UserName = user.UserName,
                FirstName = user.FirstName,
                LastName = user.LastName,
                PhotoUrl = user.PhotoUrl
            };

            return Ok(membershortendto);
        }

        [HttpPut]
        public async Task<ActionResult> UpdateUser(MemberUpdateDTO memberUpdateDTO, IFormFile file)
        {
            var user = await _uow.UserRepository.GetUserByUserNameAsync(User.GetUsername());

            if (user == null) return NotFound();
            var folderToSavePhoto = $"{User.GetUserId()}/UserPhoto";
            var result = await _photoService.AddPhotoAsync(file, User.GetUserId().ToString(), folderToSavePhoto);
            if (result.Error != null) return BadRequest(result.Error.Message);
            memberUpdateDTO.PhotoUrl = result.SecureUrl.AbsoluteUri;

            user.ModifiedAt = DateTime.UtcNow;

            _mapper.Map(memberUpdateDTO, user);

            if (await _uow.Complete()) return NoContent();

            return BadRequest("Failed to update user");
        }

        /// <summary>
        /// /// Add delivery address for the current user and
        /// set it as the default main address if they do not have any delivery address
        /// </summary>
        /// <param name="deliveryAddressDto"></param>
        /// <returns>GetUser action with current username and deliveryaccress dto</returns>
        [HttpPost("DeliveryAddress/add")]
        public async Task<ActionResult<DeliveryAddressDto>> 
            AddDeliveryAddress(
            [FromBody] DeliveryAddressDto deliveryAddressDto)
        {
            var username = User.GetUsername();
            var user = await _uow.UserRepository.GetUserDeliveryAddressesAsync(username);

            if (user == null) return BadRequest("Something went wrong");

            // Xử lý `IsMain` nếu cần
            if (user.DeliveryAddresses.Count == 0)
            {
                deliveryAddressDto.IsMain = true;
            }
            else if (deliveryAddressDto.IsMain)
            {
                foreach (var address in user.DeliveryAddresses)
                {
                    address.IsMain = false;
                }
            }

            // **Tạo entity thủ công (chưa dùng AutoMapper)**
            var deliveryAddress = new DeliveryAddress
            {
                SuggestiveName = deliveryAddressDto.SuggestiveName,
                FullName = deliveryAddressDto.FullName,
                ProvinceName = deliveryAddressDto.ProvinceName,
                ProvinceId = deliveryAddressDto.ProvinceId,
                ProvinceCode = deliveryAddressDto.ProvinceCode,
                DistrictName = deliveryAddressDto.DistrictName,
                DistrictId= deliveryAddressDto.DistrictId,
                DistrictCode = deliveryAddressDto.DistrictCode,
                WardName = deliveryAddressDto.WardName,
                WardCode = deliveryAddressDto.WardCode,
                PhoneNumber = deliveryAddressDto.PhoneNumber,
                AddressDescription = deliveryAddressDto.AddressDescription,
                IsMain = deliveryAddressDto.IsMain,
                AppUserId = user.Id // Gán UserId
            };

            // **Thêm vào DB**
            user.DeliveryAddresses.Add(deliveryAddress);

            if (await _uow.Complete())
            {
                // **Sau khi DB tạo Id, map entity sang DTO**
                var returnDto = _mapper.Map<DeliveryAddressDto>(deliveryAddress);
                return CreatedAtAction(nameof(GetUserWithDeliveryAddresses), returnDto);
            }

            return BadRequest("Failed to add delivery address");
        }


        /// <summary>
        /// Delete delivery address for current user
        /// </summary>
        /// <param name="id">Delivery Address Id</param>
        /// <returns>ActionResult</returns>
        [HttpDelete("DeliveryAddress/delete")]
        public async Task<ActionResult> DeleteDeliveryAddress([FromQuery] Guid id)
        {
            var currentUserName = User.GetUsername();

            var result = _uow.UserRepository.RemoveDeliveryAddressById(currentUserName, id);

            if (result == false) return BadRequest("Failed to delete delivery address");

            if (await _uow.Complete())
            {
                return Ok();
            }

            return BadRequest("Failed to delete delivery address");
        }

        /// <summary>
        /// update delivery address by id
        /// </summary>
        /// <param name="deliveryAddressDto"></param>
        /// <param name="id">delivery address id</param>
        /// <returns>204 Nocontent</returns>
        [HttpPut("DeliveryAddress/update")]
        public async Task<ActionResult> UpdateDeliveryAddress([FromBody] DeliveryAddressDto deliveryAddressDto)
        {
            var currentUserName = User.GetUsername();

            var user = await _uow.UserRepository.GetUserDeliveryAddressesAsync(currentUserName);

            var deliveryAddress = user.DeliveryAddresses.FirstOrDefault(d => d.Id == deliveryAddressDto.Id);

            if (deliveryAddress == null) return BadRequest("Delivery address is not exists");

            if (deliveryAddressDto.IsMain == true)
            {
                foreach (var item in user.DeliveryAddresses)
                {
                    if (item.IsMain == true)
                    {
                        item.IsMain = false;
                    }
                }
            }

            _mapper.Map(deliveryAddressDto, deliveryAddress);

            deliveryAddress.ModifiedAt = DateTime.UtcNow;

            if (await _uow.Complete()) return NoContent();

            return BadRequest("Failed to update delivery address");
        }

        [HttpPut("UpdateUserWithDeliveryAddress")]
        public async Task<ActionResult> UpdateUserWithDeliveryAddress(
            [FromBody] UserWithDeliveryAddressesDto userWithDeliveryAddressesDto)
        {
            var user = await _uow.UserRepository.GetUserByUserNameAsync(User.GetUsername());

            _mapper.Map(userWithDeliveryAddressesDto, user);

            if (_uow.HasChanges())
            {
                await _uow.Complete();
                return NoContent();
            }

            ;


            return BadRequest("Failed to update user with address");
        }

        /// <summary>
        /// Get delivery addresses of current user
        /// </summary>
        /// <returns></returns>
        [HttpGet("DeliveryAddress/DeliveryAddress")]
        public async Task<ActionResult<ICollection<DeliveryAddressDto>>> GetCurrentUserWithDeliveryAddress()
        {
            var currentUser = await _uow.UserRepository.GetUserDeliveryAddressesAsync(User.GetUsername());

            var deliveryAddresses = currentUser.DeliveryAddresses;

            if (deliveryAddresses == null) deliveryAddresses = [];

            return Ok(_mapper.Map<ICollection<DeliveryAddressDto>>(deliveryAddresses));
        }

        /// <summary>
        /// Get delivery addresses of current user
        /// </summary>
        /// <returns>UserWithDeliveryAddressesDto</returns>
        [HttpGet("GetUserWithDeliveryAddresses")]
        public async Task<ActionResult<UserWithDeliveryAddressesDto>> GetUserWithDeliveryAddresses()
        {
            var currentUserName = User.GetUsername();
            var user = await _uow.UserRepository.GetUserDeliveryAddressesAsync(currentUserName);
            return Ok(_mapper.Map<UserWithDeliveryAddressesDto>(user));
        }

        [HttpPost("update-avatar")]
        public async Task<ActionResult<string>> UpdatePhoto([FromForm] IFormFile file)
        {
            var user = await _uow.UserRepository.GetUserByUserNameAsync(User.GetUsername());

            if (user == null) return NotFound();

            if (user.PhotoUrl != null)
            {
                await _photoService.DeletePhotoAsync(user.PublicId);
            }

            var result = await _photoService.AddPhotoNeilAsync(file);

            if (result.Error != null) return BadRequest(result.Error.Message);


            user.PhotoUrl = result.SecureUrl.AbsoluteUri;
            user.PublicId = result.PublicId;

            if (await _uow.Complete())
            {
                return CreatedAtAction(nameof(GetUser), new { username = user.UserName }, user.PhotoUrl);
            }

            return BadRequest("Failed to add photo");
        }

        [HttpPost("CartItems")]
        public async Task<ActionResult<CartItemDto>> AddCartItems([FromBody]AddCartItemDto addCartItemDto)
        {
            // check condition if the quantity of the cart > available quantity
            var userWithCartItems =  await _uow.CartRepository.GetUserWithCartItems(User.GetUserId());

            var sku = await _uow.ProductRepository.GetProductSKUByIdAsync(addCartItemDto.SkuId);

            if (sku == null) return BadRequest("Sku is not existing");

            var cartItemExist = userWithCartItems.CartItems.FirstOrDefault(x => x.SkuId == addCartItemDto.SkuId);

            if (cartItemExist != null)
            {
                cartItemExist.Quantity += addCartItemDto.Quantity;
                cartItemExist.ModifiledAt = DateTime.UtcNow;
                if (await _uow.Complete()) return NoContent();
            }
            else
            {
                var cartItem = new CartItem()
                {
                    Quantity = addCartItemDto.Quantity,
                    AppUserId = User.GetUserId(),
                    SkuId = addCartItemDto.SkuId
                };

                userWithCartItems.CartItems.Add(cartItem);
                
                if (await _uow.Complete())
                {
                    // var user = await _uow.CartRepository.GetUserWithCartItems(User.GetUserId());
                    // CartItem cartItemReturn = user.CartItems.FirstOrDefault(x =>
                    //     x.SkuId == addCartItemDto.SkuId && x.AppUserId == User.GetUserId());
                    // var userCart = await _uow.ProductRepository.getUserBySkuId(addCartItemDto.SkuId);
                    // CartItemDto cartItemDto = _mapper.Map<CartItemDto>(cartItemReturn);
                    //
                    // ICollection<CartItemDto> cartItemDtosList = new List<CartItemDto>();
                    // cartItemDtosList.Add(cartItemDto);
                    //
                    // var userWithCartItemDto = new UserWithCartItemsDto()
                    // {
                    //     UserId = userCart.Id,
                    //     FirstName = userCart.FirstName,
                    //     LastName = userCart.LastName,
                    //     CartItems = cartItemDtosList
                    // };
                    //
                    // return CreatedAtAction(nameof(GetCartItems), new {}, userWithCartItemDto);
                    return Ok();
                }
            }
            return BadRequest("Failed to add item to cart");
        }

        [HttpGet("CartItems")]
        public async Task<ActionResult<ICollection<UserWithCartItemsDto>>> GetCartItems()
        {
            var userWithCartItems = await _uow.CartRepository.GetUserWithCartItems(User.GetUserId());
            
            ICollection<CartItem> cartItems= userWithCartItems.CartItems;

            var cartItemsDto = _mapper.Map<ICollection<CartItemDto>>(cartItems);
            
            var userCartItemsList = new List<UserWithCartItemsDto>();

            foreach (var item in cartItemsDto)
            {
                if (item?.ProductSKUWithAddressDTO != null)
                {
                    string productName = await _uow.ProductRepository.getProductNameBySkuId(item.ProductSKUWithAddressDTO.Id);

                    item.ProductName = productName;
                    
                    var user = await _uow.ProductRepository.getUserBySkuId(item.ProductSKUWithAddressDTO.Id);
                    

                    if (user != null)
                    {
                        var userWithMainDeliveryAddress = await _uow.UserRepository.GetUserMainDeliveryAddressAsync(user.UserName);

                        var userWithMainDeliveryAddressDto = _mapper.Map<UserWithDeliveryAddressesDto>(userWithMainDeliveryAddress);
                        
                        item.ProductSKUWithAddressDTO.DeliveryAddressDto = userWithMainDeliveryAddressDto.DeliveryAddresses.FirstOrDefault();
                        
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
            

            return Ok(userCartItemsList);
        }

        [HttpDelete("CartItems/{skuId}")]
        public async Task<ActionResult> DeleteCartItem(string skuId)
        {
            var userWithCartItems = await _uow.CartRepository.GetUserWithCartItems(User.GetUserId());

            var cartItem = userWithCartItems.CartItems.FirstOrDefault(x => x.AppUserId == User.GetUserId() && x.SkuId == skuId);

            if (cartItem == null) return BadRequest("Cart item doesn't exist");

            userWithCartItems.CartItems.Remove(cartItem);

            if (await _uow.Complete()) return NoContent();

            return BadRequest("Failed to delete cart item");
        }

        [HttpPut("CartItems/quantity/{id}")]
        public async Task<ActionResult> SubtractQuantity([FromRoute]string id)
        {
            // check condition if the quantity of the cart > available quantity
            var userWithCartItems =  await _uow.CartRepository.GetUserWithCartItems(User.GetUserId());

            var sku = await _uow.ProductRepository.GetProductSKUByIdAsync(id);

            if (sku == null) return BadRequest("Sku is not existing");

            var cartItemExist = userWithCartItems.CartItems.FirstOrDefault(x => x.SkuId == id);
            if (cartItemExist != null)
            {
                if (cartItemExist.Quantity > 1)
                {
                    cartItemExist.Quantity -= 1;
                    cartItemExist.ModifiledAt = DateTime.UtcNow;
                }
                if (await _uow.Complete()) return NoContent();
            }

            return BadRequest("Failed to updaste cart item");
        }
    }
}












