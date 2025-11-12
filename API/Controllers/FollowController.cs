using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.DTOs;
using API.Entities.EntitiesUser;
using API.Extensions;
using API.Interfaces;
using AutoMapper;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    public class FollowController: BaseApiController
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;

        public FollowController(IUnitOfWork uow, IMapper mapper)
        {
            _uow = uow;
            _mapper = mapper;
        }

        [HttpPost("{shopid}")]
        public async Task<IActionResult> AddFollow(int shopid)
        {
            var UserId = User.GetUserId();
            var Shop = await _uow.UserRepository.GetUserByIdAsync(shopid);
            var UserLike = await _uow.FollowRepository.GetUserWithFollows(UserId);

            if(Shop == null) return NotFound();

            if(UserLike.Id == shopid) return BadRequest("Bạn không thể theo dõi chính mình!");

            var userFollow = await _uow.FollowRepository.GetUserLike(UserId, Shop.Id);

            if(userFollow != null) return BadRequest("You already like this user");

            userFollow = new FollowShop
            {
                UserId = UserId,
                ShopId = Shop.Id
            };

            UserLike.FollowedShops.Add(userFollow);

            var userLikedto = _mapper.Map<FollowShopDTO>(userFollow);

            if(await _uow.Complete()) return Ok(userLikedto);

            return BadRequest("Lỗi khi theo dõi shop!");
        }

        [HttpDelete("{shopid}")] 
        public async Task<IActionResult> DeleteFollow(int shopid)
        {
            var UserId = User.GetUserId();
            var Shop = await _uow.UserRepository.GetUserByIdAsync(shopid);
            var UserLike = await _uow.FollowRepository.GetUserWithFollows(UserId);

            if(Shop == null) return NotFound();

            if(UserLike.Id == shopid) return BadRequest("Bạn không thể theo dõi chính mình!");

            var userFollow = await _uow.FollowRepository.GetUserLike(UserId, Shop.Id);

            if(userFollow == null) return BadRequest("Không tìm thấy shop bạn theo dõi!");

            UserLike.FollowedShops.Remove(userFollow);

            var userLikedto = _mapper.Map<FollowShopDTO>(userFollow);

            if(await _uow.Complete()) return Ok(userLikedto);

            return BadRequest("Lỗi khi bỏ theo dõi shop!");
        }

        [HttpGet("{shopId}")]
        public async Task<bool> GetFollowShop(int shopId)
        {
            var userFollow = await _uow.FollowRepository.GetUserLike(User.GetUserId(), shopId);
            if(userFollow == null) return false;

            return true;
        }

        [HttpGet("get-followers-and-shopfollowed/{shopId}")]
        public async Task<IActionResult> GetFollowersAndShopFollowed(int shopId)
        {
            var ListFollowShop = await  _uow.FollowRepository.GetListFollows(shopId);
            var ListUserFollowShop = await  _uow.FollowRepository.GetUserListFollows(shopId);

            var followShop = new FollowShopWithCountDTO {
                Followers = ListFollowShop.Count(),
                ShopFollowers = ListUserFollowShop.Count()
            };

            return Ok(followShop);

            
        }
    }
}