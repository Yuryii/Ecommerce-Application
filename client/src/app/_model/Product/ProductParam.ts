import { Product, ProductResponse } from './Product';
export class ProductParams{
    categoryId?: string;
    minPrice?: number;
    maxPrice?: number;
    province?: string;
    orderBy = "lastCreated";
    searchResult ="";
    pageNumber = 1;
    pageSize = 24;

    // constructor(product: ProductResponse){
    //     this.categoryId = product.categoryId;
    //     this.sellingPlace = product.productSellingPlace;
    //     this.price = product.skUs.find(sku => sku.isMain === true)?.price??0;
    // }
}
