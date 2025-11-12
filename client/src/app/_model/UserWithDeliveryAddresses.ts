import { DeliveryAddress } from "./DeliveryAddress"

export interface UserWithDeliveryAddresses {
  id: number
  userName: string
  photoUrl: any
  firstName: string
  lastName: string
  gender: string
  dateOfBirth: string
  introduction: any
  deliveryAddresses: DeliveryAddress[]
}
