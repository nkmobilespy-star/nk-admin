'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getIdTokenResult, onAuthStateChanged } from 'firebase/auth';
import {
  arrayUnion,
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { ADMIN_ALLOWED_EMAIL, ADMIN_ALLOWED_UID, auth, db, initAnalytics, initWebPushNotifications } from '@/lib/firebase';
import {
  ActivityLog,
  ChatMessage,
  CommerceOrder,
  DeliveryPartner,
  PartnerStatus,
  ShopOwner,
  ShopStatus,
  StaffMember,
  WarehouseSettings,
} from '@/types/admin';

export interface ToastAlert {
  id: string;
  title: string;
  body: string;
  tone: 'success' | 'red' | 'info';
}

interface AdminStoreContextValue {
  shops: ShopOwner[];
  partners: DeliveryPartner[];
  orders: CommerceOrder[];
  messages: ChatMessage[];
  staff: StaffMember[];
  logs: ActivityLog[];
  settings: WarehouseSettings;
  firestoreConnected: boolean;
  toasts: ToastAlert[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, body: string, tone?: ToastAlert['tone']) => void;
  updateShopStatus: (shopId: string, status: ShopStatus, reason?: string) => void;
  updatePartnerStatus: (partnerId: string, status: PartnerStatus, reason?: string) => void;
  confirmChatOrder: (msgId: string) => void;
  declineChatOrder: (msgId: string, reason: string) => void;
  sendAdminChat: (threadId: string, threadType: 'shop' | 'partner', text: string) => void;
  assignPartnerToOrder: (orderId: string, partnerId: string) => void;
  verifyWarehousePickupOtp: (orderId: string) => void;
  verifyDeliveryOtp: (orderId: string) => void;
  addStaffMember: (member: Omit<StaffMember, 'id' | 'createdAt' | 'active'>) => void;
  toggleStaffActive: (id: string) => void;
  updateSettings: (next: Partial<WarehouseSettings>) => void;
}

const AdminStoreContext = createContext<AdminStoreContextValue | null>(null);

const DEFAULT_SETTINGS: WarehouseSettings = {
  name: 'NK Central Warehouse',
  address: 'Plot 42, Industrial Estate, Guindy, Chennai',
  lat: 13.0067,
  lng: 80.2206,
  deliveryRadiusKm: 5,
  baseDeliveryFee: 40,
  perKmFee: 12,
  emailAlerts: true,
  smsOtpAlerts: true,
};

function distanceFromWarehouseKm(lat: number, lng: number): number {
  return distanceBetweenKm(lat, lng, DEFAULT_SETTINGS.lat, DEFAULT_SETTINGS.lng);
}

function distanceBetweenKm(lat: number, lng: number, warehouseLat: number, warehouseLng: number): number {
  if (!lat || !lng) return Number.POSITIVE_INFINITY;
  const toRad = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRad(lat - warehouseLat);
  const dLng = toRad(lng - warehouseLng);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(warehouseLat)) * Math.cos(toRad(lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const SEED_SHOPS: ShopOwner[] = [
  {
    id: 'SH-1042',
    ownerName: 'Karthik Raj',
    shopName: 'NK Electronics & Mart',
    mobile: '+91 98765 43210',
    address: '14, Anna Salai, Teynampet, Chennai',
    gstin: '33AABCU9603R1ZM',
    lat: 13.0382,
    lng: 80.2471,
    status: 'approved',
    createdAt: '2026-12-10',
  },
  {
    id: 'SH-1043',
    ownerName: 'Priya Menon',
    shopName: 'Metro Appliances Hub',
    mobile: '+91 98450 12345',
    address: '88, 100 Feet Road, Velachery, Chennai',
    gstin: '33AAACM4129B1Z2',
    lat: 12.9915,
    lng: 80.218,
    status: 'under_review',
    createdAt: '2026-12-14',
  },
];

const SEED_PARTNERS: DeliveryPartner[] = [
  {
    id: 'NK-GO-DEMO-1',
    name: 'Sample Partner',
    mobile: '+91 91234 56780',
    vehicleNumber: 'TN 09 CK 4821',
    licenseNo: 'TN-01-20210045871',
    aadharNo: '4829 1029 3847',
    panNo: 'ABCDE1234F',
    status: 'approved',
    onlineState: 'offline',
    lat: 13.019,
    lng: 80.232,
    distanceFromWarehouseKm: 1.4,
    rating: 4.9,
    completedDeliveries: 84,
    totalEarnings: 5040,
    createdAt: '2026-12-08',
  },
  {
    id: 'NK-GO-79',
    name: 'Suresh Babu',
    mobile: '+91 99887 76655',
    vehicleNumber: 'TN 10 XY 3340',
    licenseNo: 'TN-09-20190088123',
    aadharNo: '7712 8834 9910',
    panNo: 'FGHIJ5678K',
    status: 'under_review',
    onlineState: 'offline',
    lat: 13.025,
    lng: 80.235,
    distanceFromWarehouseKm: 2.6,
    rating: 4.7,
    completedDeliveries: 0,
    totalEarnings: 0,
    createdAt: '2026-12-14',
  },
];

const SEED_ORDERS: CommerceOrder[] = [
  {
    id: 'ORD-4587',
    shopId: 'SH-1042',
    shopName: 'NK Electronics & Mart',
    shopAddress: '14, Anna Salai, Teynampet, Chennai',
    shopLat: 13.0382,
    shopLng: 80.2471,
    productName: 'Wireless Earbuds Pro',
    productQty: 5,
    productPrice: 1999,
    deliveryCharge: 120,
    status: 'pending_admin',
    timeline: [
      { label: 'Submitted via StoreHub Chat', time: '10:15 AM', done: true },
    ],
    createdAt: '2026-12-14 10:15 AM',
  },
];

const SEED_STAFF: StaffMember[] = [
  {
    id: 'stf-1',
    staffId: 'ADMIN-01',
    name: 'Riyash Khan',
    role: 'Super Admin',
    mobile: '+91 90000 00001',
    permissions: ['All Access', 'Approve KYC', 'Confirm Orders', 'Manage Staff', 'Settings'],
    active: true,
    createdAt: '2026-12-01',
  },
  {
    id: 'stf-2',
    staffId: 'STF-101',
    name: 'Divya Sharma',
    role: 'Order Manager',
    mobile: '+91 90000 00002',
    permissions: ['Confirm Orders', 'Chat Support', 'Dispatch Fleet'],
    active: true,
    createdAt: '2026-12-05',
  },
];

export function AdminStoreProvider({ children }: { children: React.ReactNode }) {
  const [shops, setShops] = useState<ShopOwner[]>(SEED_SHOPS);
  const [partners, setPartners] = useState<DeliveryPartner[]>(SEED_PARTNERS);
  const [orders, setOrders] = useState<CommerceOrder[]>(SEED_ORDERS);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>(SEED_STAFF);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [settings, setSettings] = useState<WarehouseSettings>(DEFAULT_SETTINGS);
  const [firestoreConnected, setFirestoreConnected] = useState(false);
  const [hasAdminAccess, setHasAdminAccess] = useState(false);
  const [toasts, setToasts] = useState<ToastAlert[]>([]);
  const toastSeqRef = useRef(0);

  const pushToast = useCallback((title: string, body: string, tone: ToastAlert['tone'] = 'info') => {
    toastSeqRef.current += 1;
    const id = `toast-${Date.now()}-${toastSeqRef.current}`;
    setToasts((prev) => {
      if (prev.some((t) => t.title === title && t.body === body)) return prev;
      return [...prev, { id, title, body, tone }];
    });
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  useEffect(() => {
    initAnalytics();
    let disposed = false;
    const unsubscribers: (() => void)[] = [];

    const handleListenerError = (error: unknown) => {
      if (disposed) return;
      setFirestoreConnected(false);
      const firebaseError = error as { code?: string; message?: string };
      if (firebaseError.code === 'permission-denied') {
        pushToast(
          'Firestore access restricted',
          'Update Firebase rules to grant access only to authorized admin accounts.',
          'info'
        );
      }
    };

    const subscribe = () => {
      if (disposed) return;

      unsubscribers.push(
        onSnapshot(
          collection(db, 'shops'),
          (snap) => {
            setFirestoreConnected(true);
            setShops(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShopOwner, 'id'>) })));
          },
          handleListenerError
        ),
        onSnapshot(
          collection(db, 'partners'),
          (snap) => {
            setPartners(
              snap.docs.map((d) => {
                const data = d.data();
                return {
                  id: d.id,
                  name: data.name || data.fullName || 'Partner',
                  mobile: data.mobile || '',
                  vehicleNumber: data.vehicleNumber || data.rcNumber || 'Vehicle details pending',
                  licenseNo: data.licenseNo || data.dlNumber || '',
                  aadharNo: data.aadharNo || data.aadhaarNo || '',
                  panNo: data.panNo || '',
                  status: (data.status || (data.kycStatus === 'approved' ? 'approved' : 'under_review')) as PartnerStatus,
                  onlineState: data.activeOrderId
                    ? 'on_delivery'
                    : data.isOnline === true
                      ? 'online'
                      : 'offline',
                  lat: Number(data.lat ?? 0),
                  lng: Number(data.lng ?? 0),
                  distanceFromWarehouseKm: Number(data.distanceFromWarehouseKm ?? distanceFromWarehouseKm(Number(data.lat ?? 0), Number(data.lng ?? 0))),
                  rating: Number(data.rating ?? 0),
                  completedDeliveries: Number(data.completedDeliveries ?? 0),
                  totalEarnings: Number(data.totalEarnings ?? data.walletBalance ?? 0),
                  createdAt: data.createdAt || '',
                };
              })
            );
          },
          handleListenerError
        ),
        onSnapshot(
          collection(db, 'orders'),
          (snap) => setOrders(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CommerceOrder, 'id'>) }))),
          handleListenerError
        ),
        onSnapshot(
          collection(db, 'staff'),
          (snap) => setStaff(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StaffMember, 'id'>) }))),
          handleListenerError
        ),
        onSnapshot(
          doc(db, 'settings', 'global'),
          (snap) => {
            if (snap.exists()) setSettings(snap.data() as WarehouseSettings);
          },
          handleListenerError
        ),
        onSnapshot(
          query(collection(db, 'logs'), orderBy('timestamp', 'desc')),
          (snap) => setLogs(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLog, 'id'>) }))),
          handleListenerError
        )
      );
    };

    if (!auth) return;
    const authInstance = auth;
    const unsubscribeAuth = onAuthStateChanged(authInstance, (user) => {
      unsubscribers.splice(0).forEach((unsubscribe) => unsubscribe());
      setHasAdminAccess(false);
      setFirestoreConnected(false);
      if (!user) return;

      void getIdTokenResult(user, true)
        .then(({ claims }) => {
          const isAllowed =
            claims.role === 'admin' ||
            user.uid === ADMIN_ALLOWED_UID ||
            user.email?.toLowerCase() === ADMIN_ALLOWED_EMAIL;
          if (disposed || authInstance.currentUser?.uid !== user.uid || !isAllowed) return;
          setHasAdminAccess(true);
          subscribe();
        })
        .catch(handleListenerError);
    });

    return () => {
      disposed = true;
      unsubscribeAuth();
      unsubscribers.splice(0).forEach((unsubscribe) => unsubscribe());
    };
  }, [pushToast]);

  // Real-time listener for all shop chat subcollections
  useEffect(() => {
    if (!hasAdminAccess || !auth?.currentUser) return;
    let active = true;
    let unsubPush: (() => void) | undefined;
    const user = auth.currentUser;

    void initWebPushNotifications((title, body) => {
      if (active) pushToast(title, body, 'info');
    }).then((res) => {
      if (!active || !res) {
        res?.unsubscribe();
        return;
      }
      unsubPush = res.unsubscribe;
      void setDoc(
        doc(db, 'adminTokens', user.uid),
        {
          token: res.token,
          uid: user.uid,
          email: user.email || '',
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      ).catch(() => {});
    });

    return () => {
      active = false;
      unsubPush?.();
    };
  }, [hasAdminAccess, pushToast]);

  // Real-time listener for all shop chat subcollections
  useEffect(() => {
    if (!hasAdminAccess || shops.length === 0) return;
    const unsubs = shops.map((s) =>
      onSnapshot(
        query(collection(db, 'chats', s.id, 'messages'), orderBy('createdAt', 'asc')),
        (snap) => {
          const shopMsgs = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ChatMessage, 'id'>),
          }));
          setMessages((prev) => [
            ...prev.filter((m) => m.threadId !== s.id),
            ...shopMsgs,
          ]);
        },
        () => setFirestoreConnected(false)
      )
    );
    return () => unsubs.forEach((u) => u());
  }, [hasAdminAccess, shops]);

  const dismissToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const runFirestoreWrite = async (operation: () => Promise<unknown>, successTitle: string, successBody: string) => {
    try {
      await operation();
      pushToast(successTitle, successBody, 'success');
      return true;
    } catch (error: unknown) {
      const firebaseError = error as { code?: string };
      if (firebaseError.code === 'permission-denied') {
        pushToast(
          'Firestore write blocked',
          'Your account does not have permission to update Firestore. Configure the admin security rules.',
          'red'
        );
      } else {
        pushToast('Firestore update failed', 'Please check your connection and try again.', 'red');
      }
      return false;
    }
  };

  const addLog = async (action: string, target: string) => {
    const id = `log-${Date.now()}`;
    await setDoc(doc(db, 'logs', id), {
      actor: 'NK Admin',
      action,
      target,
      timestamp: new Date().toISOString(),
    });
  };

  const updateShopStatus = async (shopId: string, status: ShopStatus, reason?: string) => {
    setShops((prev) => prev.map((shop) =>
      shop.id === shopId ? { ...shop, status, ...(reason ? { rejectionReason: reason } : {}) } : shop
    ));
    await runFirestoreWrite(
      async () => {
        await updateDoc(doc(db, 'shops', shopId), {
          status,
          ...(reason ? { rejectionReason: reason } : {}),
        });
        await addLog(`Shop ${status}`, shopId);
      },
      'Firestore Updated ✓',
      `Shop ${shopId} marked ${status}`
    );
  };

  const updatePartnerStatus = async (partnerId: string, status: PartnerStatus) => {
    setPartners((prev) => prev.map((partner) =>
      partner.id === partnerId
        ? {
            ...partner,
            status,
            onlineState: 'offline',
          }
        : partner
    ));
    await runFirestoreWrite(
      async () => {
        await updateDoc(doc(db, 'partners', partnerId), {
          status,
          kycStatus: status === 'approved' ? 'approved' : 'rejected',
          onlineState: 'offline',
          isOnline: false,
        });
        await addLog(`Partner ${status}`, partnerId);
      },
      'Firestore Updated ✓',
      `Partner ${partnerId} KYC ${status}`
    );
  };

  const confirmChatOrder = async (msgId: string) => {
    const targetMsg = messages.find((m) => m.id === msgId);
    if (!targetMsg || targetMsg.actionStatus !== 'pending') return;
    const orderId = targetMsg.orderId || `ORD-${4590 + orders.length}`;
    const pickupCode = String(Math.floor(100000 + Math.random() * 900000));
    const deliveryCode = String(Math.floor(100000 + Math.random() * 900000));

    await updateDoc(doc(db, 'chats', targetMsg.threadId, 'messages', msgId), {
      actionStatus: 'confirmed',
      orderId,
    });

    const replyId = `m-${Date.now()}`;
    await setDoc(doc(db, 'chats', targetMsg.threadId, 'messages', replyId), {
      id: replyId,
      threadId: targetMsg.threadId,
      threadType: 'shop',
      sender: 'admin',
      senderName: 'NK Admin',
      text: `Order Confirmed ✓ (${orderId}). Nearby online delivery partners have been notified. A partner will be assigned after accepting the order.`,
      orderId,
      actionStatus: 'confirmed',
      createdAt: new Date().toISOString(),
    });

    await setDoc(
      doc(db, 'orders', orderId),
      {
        status: 'confirmed',
        partnerId: null,
        partnerName: null,
        storeHubConfirmationPending: true,
        pickupCode,
        deliveryCode,
        timeline: arrayUnion({ label: 'Order Confirmed by Admin', time: 'Just now', done: true }),
      },
      { merge: true }
    );

    await addLog('Order Confirmed; Nearby Partners Notified', orderId);
    pushToast('Order Confirmed ✓', `${orderId} synced to Firestore`, 'success');
  };

  const declineChatOrder = async (msgId: string, reason: string) => {
    const targetMsg = messages.find((m) => m.id === msgId);
    if (!targetMsg) return;
    await updateDoc(doc(db, 'chats', targetMsg.threadId, 'messages', msgId), {
      actionStatus: 'declined',
    });
    const replyId = `m-${Date.now()}`;
    await setDoc(doc(db, 'chats', targetMsg.threadId, 'messages', replyId), {
      id: replyId,
      threadId: targetMsg.threadId,
      threadType: 'shop',
      sender: 'admin',
      senderName: 'NK Admin',
      text: `Order Declined: ${reason}`,
      orderId: targetMsg.orderId || null,
      actionStatus: 'declined',
      createdAt: new Date().toISOString(),
    });
    if (targetMsg.orderId) {
      await updateDoc(doc(db, 'orders', targetMsg.orderId), {
        status: 'declined',
        declineReason: reason,
      });
    }
    await addLog('Order Declined', targetMsg.orderId || targetMsg.threadId);
    pushToast('Order Declined', reason, 'red');
  };

  const sendAdminChat = async (threadId: string, threadType: 'shop' | 'partner', text: string) => {
    const id = `m-${Date.now()}`;
    await setDoc(doc(db, 'chats', threadId, 'messages', id), {
      id,
      threadId,
      threadType,
      sender: 'admin',
      senderName: 'NK Admin',
      text,
      createdAt: new Date().toISOString(),
    });
  };

  const assignPartnerToOrder = async (orderId: string, partnerId: string) => {
    const partner = partners.find((p) => p.id === partnerId);
    if (!partner || partner.status !== 'approved' || partner.onlineState !== 'online') {
      pushToast('Partner unavailable', 'Choose an approved partner who is online.', 'red');
      return;
    }
    const orderRef = doc(db, 'orders', orderId);
    const partnerRef = doc(db, 'partners', partnerId);
    const settingsRef = doc(db, 'settings', 'global');
    await runFirestoreWrite(
      async () => {
        await runTransaction(db, async (transaction) => {
          const orderSnap = await transaction.get(orderRef);
          const partnerSnap = await transaction.get(partnerRef);
          const settingsSnap = await transaction.get(settingsRef);
          if (!orderSnap.exists() || !partnerSnap.exists()) {
            throw new Error('Order or delivery partner no longer exists.');
          }
          const orderData = orderSnap.data();
          const partnerData = partnerSnap.data();
          const settingsData: Partial<WarehouseSettings> & {
            warehouse?: { lat?: number; lng?: number };
          } = settingsSnap.exists()
            ? (settingsSnap.data() as Partial<WarehouseSettings>)
            : DEFAULT_SETTINGS;
          const warehouse = settingsData?.warehouse || {};
          const warehouseLat = Number(warehouse.lat ?? settingsData?.lat ?? DEFAULT_SETTINGS.lat);
          const warehouseLng = Number(warehouse.lng ?? settingsData?.lng ?? DEFAULT_SETTINGS.lng);
          const radiusKm = Number(settingsData?.deliveryRadiusKm ?? DEFAULT_SETTINGS.deliveryRadiusKm);
          const partnerDistanceKm = distanceBetweenKm(
            Number(partnerData.lat ?? 0),
            Number(partnerData.lng ?? 0),
            warehouseLat,
            warehouseLng
          );
          if (orderData.status !== 'confirmed' || orderData.partnerId) {
            throw new Error('Another partner has already accepted this order.');
          }
          if (
            partnerData.isOnline !== true ||
            (partnerData.kycStatus ?? partnerData.status) !== 'approved' ||
            partnerData.activeOrderId ||
            partnerDistanceKm > radiusKm
          ) {
            throw new Error('This partner is no longer available.');
          }
          transaction.update(orderRef, {
            partnerId: partner.id,
            partnerName: partner.name,
            status: 'assigned',
            assignedAt: new Date().toISOString(),
            timeline: arrayUnion({
              label: `Assigned to ${partner.name}`,
              time: 'Just now',
              done: true,
            }),
          });
          transaction.update(partnerRef, { activeOrderId: orderId });
        });
        await addLog('Assigned Partner', `${orderId} → ${partner.name}`);
      },
      'Partner Assigned',
      `${partner.name} assigned to ${orderId}`
    );
  };

  const verifyWarehousePickupOtp = async (orderId: string) => {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'delivering',
      etaMinutes: 12,
      timeline: arrayUnion({ label: 'Warehouse Pickup OTP Verified ✓', time: 'Just now', done: true }),
    });
    await addLog('Verified Pickup OTP', orderId);
    pushToast('Order Picked Up', `${orderId} status updated in Firestore`, 'success');
  };

  const verifyDeliveryOtp = async (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    await updateDoc(doc(db, 'orders', orderId), { status: 'delivered' });
    if (order?.partnerId) {
      await updateDoc(doc(db, 'partners', order.partnerId), {
        walletBalance: increment(order.deliveryCharge || 120),
        totalEarnings: increment(order.deliveryCharge || 120),
        completedDeliveries: increment(1),
      });
    }
    await addLog('Verified Delivery OTP', orderId);
    pushToast('Delivery Completed ✓', `${orderId} completed in Firestore`, 'success');
  };

  const addStaffMember = async (member: Omit<StaffMember, 'id' | 'createdAt' | 'active'>) => {
    const id = `stf-${Date.now()}`;
    const next: StaffMember = {
      ...member,
      id,
      active: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    await setDoc(doc(db, 'staff', id), next);
    await addLog('Created Staff Account', next.staffId);
    pushToast('Staff Added ✓', `${next.name} (${next.staffId}) saved to Firestore`, 'success');
  };

  const toggleStaffActive = async (id: string) => {
    const current = staff.find((s) => s.id === id);
    if (!current) return;
    await updateDoc(doc(db, 'staff', id), { active: !current.active });
  };

  const updateSettings = async (next: Partial<WarehouseSettings>) => {
    await setDoc(doc(db, 'settings', 'global'), { ...settings, ...next }, { merge: true });
    pushToast('Settings Saved', 'Saved to Firestore settings/global', 'success');
  };

  return (
    <AdminStoreContext.Provider
      value={{
        shops,
        partners,
        orders,
        messages,
        staff,
        logs,
        settings,
        firestoreConnected,
        toasts,
        dismissToast,
        pushToast,
        updateShopStatus,
        updatePartnerStatus,
        confirmChatOrder,
        declineChatOrder,
        sendAdminChat,
        assignPartnerToOrder,
        verifyWarehousePickupOtp,
        verifyDeliveryOtp,
        addStaffMember,
        toggleStaffActive,
        updateSettings,
      }}
    >
      {children}
    </AdminStoreContext.Provider>
  );
}

export function useAdminStore() {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) throw new Error('useAdminStore must be used inside AdminStoreProvider');
  return ctx;
}
