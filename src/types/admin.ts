export type ShopStatus = 'under_review' | 'approved' | 'rejected' | 'suspended';
export type PartnerStatus = 'under_review' | 'approved' | 'rejected';
export type PartnerOnlineState = 'online' | 'on_delivery' | 'offline';
export type OrderStatus =
  | 'pending_admin'
  | 'confirmed'
  | 'assigned'
  | 'picked'
  | 'delivering'
  | 'delivered'
  | 'declined'
  | 'cancelled';

export interface ShopOwner {
  id: string;
  ownerName: string;
  shopName: string;
  mobile: string;
  address: string;
  gstin: string;
  lat: number;
  lng: number;
  status: ShopStatus;
  rejectionReason?: string;
  photoUrl?: string;
  createdAt: string;
}

export interface DeliveryPartner {
  id: string;
  name: string;
  mobile: string;
  vehicleNumber: string;
  licenseNo: string;
  aadharNo: string;
  panNo: string;
  status: PartnerStatus;
  onlineState: PartnerOnlineState;
  lat: number;
  lng: number;
  distanceFromWarehouseKm: number;
  rating: number;
  completedDeliveries: number;
  totalEarnings: number;
  createdAt: string;
}

export interface OrderTimelineStep {
  label: string;
  time: string;
  done: boolean;
}

export interface CommerceOrder {
  id: string;
  shopId: string;
  shopName: string;
  shopAddress: string;
  shopLat: number;
  shopLng: number;
  productName: string;
  productQty: number;
  productPrice: number;
  deliveryCharge: number;
  partnerId?: string;
  partnerName?: string;
  pickupCode?: string;
  deliveryCode?: string;
  etaMinutes?: number;
  status: OrderStatus;
  declineReason?: string;
  timeline: OrderTimelineStep[];
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  threadType: 'shop' | 'partner';
  sender: 'shop' | 'partner' | 'admin';
  senderName: string;
  text: string;
  product?: {
    name: string;
    price: number;
    qty: number;
    description?: string;
  };
  orderId?: string;
  actionStatus?: 'pending' | 'confirmed' | 'declined';
  createdAt: string;
}

export interface StaffMember {
  id: string;
  staffId: string;
  name: string;
  role: 'Super Admin' | 'Order Manager' | 'Chat Support' | 'Fleet Coordinator';
  mobile: string;
  permissions: string[];
  active: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface WarehouseSettings {
  name: string;
  address: string;
  lat: number;
  lng: number;
  deliveryRadiusKm: number;
  baseDeliveryFee: number;
  perKmFee: number;
  emailAlerts: boolean;
  smsOtpAlerts: boolean;
}
