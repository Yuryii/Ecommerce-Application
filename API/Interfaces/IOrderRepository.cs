using System.Collections.Generic;
using System.Threading.Tasks;
using API.EntitiesOrder;
using EntitiesOrder;

namespace API.Interfaces;

public interface IOrderRepository
{
    void AddOrder(Order order);
    void AddPayment(Payment payment);
    void UpdateOrder(Order order);

    Task<List<Order>> GetOrdersByUserId(int userId);

    Task<Payment> GetPaymentByGhnCode(string ghnCode);
}