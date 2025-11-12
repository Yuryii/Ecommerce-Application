export interface Order {
  ghnCode: string
  status: string
  note: string
  orderItemDtos: OrderItemDto[]
}

export interface OrderItemDto {
  name: any;
  quantity: number;
  length: number;
  width: number;
  height: number;
  weight: number;
  category: {
    level1:string,
    level2: string,
    level3: string
  }
}
///
export interface OrderDetailDto {
  paymentMethod: string;
  bankCode: string;
  ghnCode: string;
  status: string;
  note: string; // seller's is
  updated_date: string;
  to_name: string;
  to_phone: string;
  to_address: string;
  cod_amount: number;
  items: OrderDetailItemDto[]; // ✅ sửa lại đúng kiểu
  log: LogDto[];
}

export interface OrderDetailItemDto {
  name: any;
  quantity: number;
  length: number;
  width: number;
  height: number;
  weight: number;
  category: {
    level1:string, // skuid|type
    level2: string, // photoUrl
    level3: string // price
  }
}

export interface LogDto {
  status: string;
  updated_date: string;
}






