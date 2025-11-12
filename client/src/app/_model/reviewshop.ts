export interface ReviewShop {
    shopId: number;
    rating: number;
    reviewDescription: string;
}

export interface ReviewShopResponse extends ReviewShop
{
    buyerId: number;
    createdAt: Date;
    modifiedAt: Date;
    isModified: boolean;
} 