import { ProductSKU, ProductSKUResponse } from "./ProductSKU";

export interface Product {
    id: string;
    userName: string;
    productName: string;
    productDescription: string;
    deliveryAddressId: string;
    categoryId: string;
    skUs: ProductSKU[];
    isDeleted: boolean;
}

export interface ProductResponse extends Omit<Product, "skUs"> {
    skUs: ProductSKUResponse[];
    createdAt: Date;
    modifiedAt: Date;
}


