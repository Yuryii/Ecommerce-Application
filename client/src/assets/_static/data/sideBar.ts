export const menuItems = [
  {
    label: 'Hồ sơ của tôi',
    icon: 'fa fa-user',
    id: '1',
    route: 'here',
    badge: 1, // Không có thông báo
    isHighlighted: false // Không cần đánh dấu đặc biệt
  },
  {
    label: 'Tin nhắn',
    icon: 'fa fa-comment',
    id: '2',
    route: 'here',
    badge: 5, // Ví dụ có 5 tin nhắn chưa đọc
    isHighlighted: true // Đánh dấu nếu cần
  },
  {
    label: 'Tiền của tôi',
    icon: 'fa fa-money',
    id: '3',
    route: 'here',
    badge: null,
    isHighlighted: false
  },
  {
    label: 'Thông báo',
    icon: 'fa fa-bell',
    id: '4',
    route: 'here',
    badge: 2, // Có 2 thông báo mới
    isHighlighted: true
  },
  {
    label: 'Đánh giá của tôi',
    icon: 'fa fa-star',
    id: '5',
    route: 'here',
    badge: 6,
    isHighlighted: false
  }
];

export const sellerItems = [
  {
    label: 'Thêm sản phẩm',
    icon: 'fa fa-plus-circle',
    id: '6',
    route: '/product/add-product',
    badge: null,
    isHighlighted: false
  },
  {
    label: 'Tất cả sản phẩm',
    icon: 'fa fa-wpforms',
    id: '7',
    route: 'here',
    badge: 100,
    isHighlighted: false
  },
  {
    label: 'Đơn bán',
    icon: 'fa fa-line-chart',
    id: '8',
    route: 'here',
    badge: 2, // Có 3 đơn hàng mới
    isHighlighted: true
  },
  {
    label: 'Hồ sơ shop',
    icon: 'fa fa-building',
    id: '9',
    route: 'here',
    badge: null,
    isHighlighted: false
  },
  {
    label: 'Kết nối API',
    icon: 'fa fa-cloud',
    id: '10',
    route: 'here',
    badge: null,
    isHighlighted: false
  },
  {
    label: 'Hỏi đáp',
    icon: 'fa fa-question-circle',
    id: '11',
    route: 'here',
    badge: null,
    isHighlighted: false
  },
  {
    label: 'Xác minh danh tính',
    icon: 'fa fa-question-circle',
    id: '12',
    route: 'here',
    badge: 3,
    isHighlighted: false,
  }
];

export const buyerItems = [
  {
    label: 'Yêu thích',
    icon: 'fa fa-heart',
    id: '13',
    route: 'here',
    badge: null,
    isHighlighted: false
  },
  {
    label: 'Đơn mua',
    icon: 'fa fa-shopping-cart',
    id: '14',
    route: 'here',
    badge: 100,
    isHighlighted: false
  },
];
