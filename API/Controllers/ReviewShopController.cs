using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.DTOs;
using API.Entities;
using API.Extensions;
using API.Interfaces;
using AutoMapper;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    public class ReviewShopController : BaseApiController
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;

        public ReviewShopController(IUnitOfWork uow, IMapper mapper)
        {
            _uow = uow;
            _mapper = mapper;
        }
        [HttpPost("add-reviewshop")]
        public async Task<IActionResult> AddReviewShop([FromBody] ReviewShopDTO reviewShopDTO)
        {
            if (User.GetUserId() == 0) return BadRequest("Người mua chưa đăng nhập!");
            if (reviewShopDTO.ShopId == 0) return BadRequest("Người bán không hợp lệ!");
            if (reviewShopDTO.ShopId == User.GetUserId()) return BadRequest("Không thể tự đánh giá bản thân");

            var review = _mapper.Map<ReviewShop>(reviewShopDTO);

            review.BuyerId = User.GetUserId();
            review.CreatedAt = DateTime.UtcNow.AddHours(7);
            review.CreatedBy = User.GetUserId();

            var user = await _uow.UserRepository.GetUserByIdAsync(User.GetUserId());
            var reviewshops = await _uow.ReviewRepository.GetReviewShopsByUserId(User.GetUserId());
            if (reviewshops.Any(r => r.BuyerId == User.GetUserId() && r.ShopId == reviewShopDTO.ShopId))
                return BadRequest("Chỉ có thể đánh giá shop này một lần!");
            user.ReviewShops.Add(review);

            var reviewdto = _mapper.Map<ReviewShopDTO>(review);


            if (await _uow.Complete()) return Ok(reviewdto);

            return BadRequest("Lỗi khi đánh giá người bán!");

        }


        [HttpPut("edit-reviewshop")]
        public async Task<IActionResult> EditReviewShop([FromBody] ReviewShopDTO reviewShopDTO)
        {
            if (User.GetUserId() == 0) return BadRequest("Người mua chưa đăng nhập!");
            if (reviewShopDTO.ShopId == 0) return BadRequest("Người bán không hợp lệ!");

            var ListReviewShop = await _uow.ReviewRepository.GetReviewShops(reviewShopDTO.ShopId);
            var review = ListReviewShop.FirstOrDefault(r => r.BuyerId == User.GetUserId() && r.ShopId == reviewShopDTO.ShopId);
            if(review == null) return BadRequest("Không tìm thấy đánh giá shop này!");
            _mapper.Map(reviewShopDTO, review);
            review.ModifiedAt = DateTime.UtcNow.AddHours(7);
            review.ModifiedBy = User.GetUserId();
            review.isModified = true;
            review.BuyerId = User.GetUserId();

            if(!await _uow.ReviewRepository.Update(review)) return BadRequest("Không thể chỉnh sửa!");

            if(await _uow.Complete()) return Ok(review);

            return BadRequest("Lỗi khi chỉnh sửa đánh giá");



        }

        [HttpDelete("delete-reviewshop/{shopId}")]
        public async Task<IActionResult> DeleteReviewShop(int shopId)
        {
            if (User.GetUserId() == 0) return BadRequest("Người mua chưa đăng nhập!");
            var reviewToDeleted = await _uow.ReviewRepository.FindReviewShop(shopId,User.GetUserId());
            if(reviewToDeleted == null) return BadRequest("Không tìm thấy shop đang đánh giá!");

            var user = await _uow.UserRepository.GetUserByIdAsync(User.GetUserId());
            user.ReviewShops.Remove(reviewToDeleted);

            reviewToDeleted.BuyerId = User.GetUserId();

            if(await _uow.Complete()) return Ok(reviewToDeleted);

            return BadRequest("Lỗi khi xóa sản phẩm");

            
        }

        [HttpGet("get-reviewshop-by-shopid/{shopId}")]
        public async Task<ActionResult<List<ReviewShopDTO>>> GetListReviewShop(int shopId)
        {
            var ListReviewShop = await _uow.ReviewRepository.GetReviewShops(shopId);

            var ListReviewShopDTO = new List<ReviewShopDTO>();

            if (ListReviewShop != null)
            {
                foreach (var review in ListReviewShop)
                {
                    var reviewdto = _mapper.Map<ReviewShopDTO>(review);
                    ListReviewShopDTO.Add(reviewdto);
                }
            }
            return Ok(ListReviewShopDTO);
        }

        [HttpGet("get-decimal-rating/{shopId}")]
        public async Task<IActionResult> GetDecimalRating(int shopId)
        {
            var ListReviewShop = await _uow.ReviewRepository.GetReviewShops(shopId);

            decimal decimalRating = 0;

            foreach(var review in ListReviewShop) {
                decimalRating = decimalRating + review.Rating;
            }

            return Ok(decimalRating/ListReviewShop.Count());


        }

    }
}