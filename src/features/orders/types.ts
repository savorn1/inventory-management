export interface OrderDetail {
  id?: number
  productId: number
  productName: string
  qty: number
  price: number
  discount: number
  total: number
}

export interface Order {
  id: number
  orderNo: string
  clientId: number
  clientName: string
  orderDate: string
  status: string
  subtotal: number
  discount: number
  tax: number
  total: number
  paymentStatus: string
  remark: string
  details: OrderDetail[]
}
