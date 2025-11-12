import { DeliveryAddress } from "../DeliveryAddress";
import { ProductPhoto } from "./ProductPhoto";

export interface ProductSKU {
    id?: string;
    type: string;
    quantity: number;
    discount: number;
    isMain: boolean;
    price: number;
    width: number;
    height: number;
    length: number;
    weight: number;
    isBuyerPay: boolean;
    isDeleted: boolean;
    photos: ProductPhoto[];
    sKUFiles: File[];
}

export interface ProductSKUResponse extends Omit<ProductSKU, "sKUFiles"> {
    isIncreased: boolean;
    discount: number;
}

export interface ProductSKUWithDeliveryAddressResponse extends Omit<ProductSKU, "sKUFiles"> {
  isIncreased: boolean;
  discount: number;
  deliveryAddressDto: DeliveryAddress
}
