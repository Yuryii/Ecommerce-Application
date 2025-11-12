namespace API.Static;

public enum OrderStatus
{
    Pending,        // Đơn hàng đang chờ xử lý
    Shipping,     // Đang xử lý
    Shipped,        // Đã giao hàng
    SellerCancelled,      // Người bán đã hủy
    BuyerCancelled,      // Người mua đã hủy
    Returned        // Đã trả hàng
}