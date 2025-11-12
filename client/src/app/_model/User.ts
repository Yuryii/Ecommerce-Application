export interface User {
  userName: string
  token: string
  photoUrl: string
  firstName: string
  lastName: string
  roles: string[]
}

export interface MemberDetail extends Omit<User, "token"> {
  id: number
  productCount: number
  createdAt: Date
}

export interface MemberDetailWithLastMessages extends Omit<MemberDetail, "token"> {
  id: number
  lastMessage: string
}