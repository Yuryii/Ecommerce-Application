export interface OrderDto {
  orderItems: OrderItem[]
  description: string
}

export interface OrderItem {
  skuId: string
  quantity: number
}
