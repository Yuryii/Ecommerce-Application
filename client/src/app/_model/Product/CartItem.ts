import {ProductSKUWithDeliveryAddressResponse} from "./ProductSKU";

export interface UserWithCartItems {
  userId: number,
  firstName: string,
  lastName: string,
  cartItems: CartItem[]
}

export interface CartItem {
  quantity: number,
  productName: string,
  productSKUWithAddressDTO: ProductSKUWithDeliveryAddressResponse
}
