using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.EntitiesOrder;
using API.Interfaces;
using AutoMapper;
using EntitiesOrder;
using Microsoft.EntityFrameworkCore;


namespace API.Data.Repositories;

public class OrderRepository: IOrderRepository
{
    private readonly DataContext _dataContext;
    private readonly IMapper _mapper;

    public OrderRepository(DataContext dataContext, IMapper mapper)
    {
        _dataContext = dataContext;
        _mapper = mapper;
    }
    public void AddOrder(Order order)
    { 
        _dataContext.Add(order);
    }

    public void AddPayment(Payment payment)
    {
        _dataContext.Add(payment);
    }

    public void UpdateOrder(Order order)
    {
        _dataContext.Entry(order).State = EntityState.Modified;
    }

    public async Task<List<Order>> GetOrdersByUserId(int userId)
    {
        return await _dataContext.Orders.Where(o => o.UserId == userId).ToListAsync();
    }

    public async Task<Payment> GetPaymentByGhnCode(string ghnCode)
    {
        var order = await _dataContext.Orders.FirstOrDefaultAsync(o => o.GhnOrderCode == ghnCode);

        return await _dataContext.Payments.FindAsync(order.PaymentId);
    }
}