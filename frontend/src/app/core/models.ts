export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: Record<string, string>;
  timestamp?: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface UserSummary {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  roles: string[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
  user: UserSummary;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  groupName?: string;
  tagline?: string;
  description?: string;
  imageUrl?: string;
  displayOrder: number;
  active: boolean;
  featured: boolean;
}

export interface ProductImage {
  id: string;
  imageUrl: string;
  altText?: string;
  primary: boolean;
  displayOrder: number;
}

export interface ProductVariant {
  id: string;
  sku: string;
  label: string;
  weightGrams: number;
  mrp: number;
  sellingPrice: number;
  taxPercent: number;
  defaultVariant: boolean;
  active: boolean;
  availableStock: number;
  inStock: boolean;
  lowStock: boolean;
}

export interface Product {
  id: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  allergenInfo?: string;
  shelfLifeDays?: number;
  shelfLifeNote?: string;
  storageInstructions?: string;
  perishable: boolean;
  sameDayDeliveryEligible: boolean;
  vegetarian: boolean;
  featured: boolean;
  bestSeller: boolean;
  festivalSpecial: boolean;
  giftHamper: boolean;
  active: boolean;
  published: boolean;
  averageRating: number;
  reviewCount: number;
  startingPrice: number;
  startingMrp: number;
  inStock: boolean;
  ingredients: string[];
  images: ProductImage[];
  variants: ProductVariant[];
}

export interface CartItem {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  imageUrl?: string;
  variantId: string;
  variantLabel: string;
  sku: string;
  unitPrice: number;
  mrp: number;
  taxPercent: number;
  quantity: number;
  lineSubtotal: number;
  lineTax: number;
  availableStock: number;
}

export interface Cart {
  cartId: string;
  guestToken?: string;
  totalItemCount: number;
  items: CartItem[];
  couponCode?: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  estimatedDeliveryCharge: number;
  freeDeliveryThreshold: number;
  minOrderAmount: number;
  totalAmount: number;
}

export interface StoreLocation {
  id: string;
  code: string;
  name: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  openingHours: string;
  googleMapsUrl?: string;
  imageUrl?: string;
  active: boolean;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  deliveryRadiusKm: number;
}

export interface DeliverySlot {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  cutoffHoursBefore: number;
  maxOrders: number;
  active: boolean;
}

export interface HomepageBanner {
  id: string;
  slot: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaLink?: string;
  imageUrl?: string;
  displayOrder: number;
  active: boolean;
}

export interface ProductReview {
  id: string;
  productId: string;
  reviewerName: string;
  reviewerLocation?: string;
  rating: number;
  title?: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  productId?: string;
  variantId?: string;
  productName: string;
  variantLabel: string;
  sku: string;
  imageUrl?: string;
  quantity: number;
  unitPrice: number;
  taxPercent: number;
  taxAmount: number;
  lineTotal: number;
}

export interface OrderStatusHistory {
  fromStatus?: string;
  toStatus: string;
  note?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  storeId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  fulfillmentType: string;
  deliveryAddressLine1?: string;
  deliveryAddressLine2?: string;
  deliveryCity?: string;
  deliveryState?: string;
  deliveryPincode?: string;
  deliveryDate?: string;
  deliverySlotLabel?: string;
  specialInstructions?: string;
  subtotal: number;
  taxAmount: number;
  deliveryCharge: number;
  discountAmount: number;
  couponCode?: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  cancellationReason?: string;
  createdAt: string;
  items: OrderItem[];
  statusHistory: OrderStatusHistory[];
}

export interface CheckoutResponse {
  order: Order;
  razorpayKeyId?: string;
  razorpayOrderId?: string;
  amountInPaise: number;
  currency: string;
}

export interface CustomerAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  defaultAddress: boolean;
}
