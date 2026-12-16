'use client';

import React, { useEffect, useState } from 'react';
import { Check, X, Send, PackageCheck, Store, Bike } from 'lucide-react';
import { useAdminStore } from '@/store/useAdminStore';
import { NKBadge, NKButton } from '@/components/ui/NKComponents';

export function ChatManagementView() {
  const { shops, partners, messages, confirmChatOrder, declineChatOrder, sendAdminChat } =
    useAdminStore();
  const [selectedThreadId, setSelectedThreadId] = useState<string>(shops[0]?.id || 'SH-1042');
  const [selectedType, setSelectedType] = useState<'shop' | 'partner'>('shop');

  useEffect(() => {
    if (shops.length > 0 && selectedType === 'shop' && !shops.some((s) => s.id === selectedThreadId)) {
      const pendingShop = shops.find((s) =>
        messages.some((m) => m.threadId === s.id && m.actionStatus === 'pending')
      );
      setSelectedThreadId(pendingShop?.id || shops[0].id);
    }
  }, [shops, messages, selectedThreadId, selectedType]);
  const [replyText, setReplyText] = useState('');
  const [declineTargetId, setDeclineTargetId] = useState<string | null>(null);
  const [declineReason, setDeclineReason] = useState('Stock unavailable at Central Warehouse');

  const threadMessages = messages.filter((m) => m.threadId === selectedThreadId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    sendAdminChat(selectedThreadId, selectedType, replyText.trim());
    setReplyText('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-140px)]">
      {/* ADMIN-16: Unified Chat Inbox */}
      <div className="lg:col-span-4 nk-panel p-4 overflow-y-auto space-y-4">
        <div>
          <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2">
            Shop Owners (NK StoreHub)
          </p>
          <div className="space-y-1.5">
            {shops.map((s) => {
              const hasPending = messages.some(
                (m) => m.threadId === s.id && m.actionStatus === 'pending'
              );
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    setSelectedThreadId(s.id);
                    setSelectedType('shop');
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-center gap-3 ${
                    selectedThreadId === s.id
                      ? 'bg-[#FDE8E9] border-[#E50914]'
                      : 'bg-[#F4F4F4] border-transparent hover:border-[#E0E0E0]'
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0">
                    <Store size={15} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate">{s.shopName}</p>
                    <p className="text-xs text-neutral-500 truncate">{s.ownerName}</p>
                  </div>
                  {hasPending && <NKBadge label="Review" tone="amber" />}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2">
            Delivery Partners (NK Go)
          </p>
          <div className="space-y-1.5">
            {partners.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setSelectedThreadId(p.id);
                  setSelectedType('partner');
                }}
                className={`w-full text-left p-3 rounded-xl border transition flex items-center gap-3 ${
                  selectedThreadId === p.id
                    ? 'bg-[#FDE8E9] border-[#E50914]'
                    : 'bg-[#F4F4F4] border-transparent hover:border-[#E0E0E0]'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-[#E50914] text-white flex items-center justify-center shrink-0">
                  <Bike size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">{p.name}</p>
                  <p className="text-xs text-neutral-500 truncate">{p.vehicleNumber}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ADMIN-17..21: Real-time Chat & Order Confirmation Split View */}
      <div className="lg:col-span-8 nk-panel flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E0E0E0] bg-[#111111] text-white flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm">
              {selectedType === 'shop'
                ? shops.find((s) => s.id === selectedThreadId)?.shopName
                : partners.find((p) => p.id === selectedThreadId)?.name}
            </h3>
            <p className="text-[11px] text-neutral-400">
              {selectedType === 'shop'
                ? 'Synced with NK StoreHub (STORE-08)'
                : 'Synced with NK Go Fleet'}
            </p>
          </div>
          <NKBadge label="Live Firestore" tone="green" />
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F4F4F4]">
          {threadMessages.map((m) => {
            const isAdmin = m.sender === 'admin';
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[78%] rounded-2xl p-3.5 text-sm shadow-sm ${
                    isAdmin
                      ? 'bg-[#111111] text-white'
                      : 'bg-white text-[#111111] border border-[#E0E0E0]'
                  }`}
                >
                  <p className="text-[11px] opacity-70 mb-1">
                    {m.senderName} • {m.createdAt}
                  </p>

                  {m.product && (
                    <div className="p-3 rounded-xl bg-[#F4F4F4] text-[#111111] border border-[#E0E0E0] mb-2">
                      <p className="font-bold flex items-center gap-1.5">
                        <PackageCheck size={15} className="text-[#E50914]" /> {m.product.name}
                      </p>
                      <p className="text-xs font-extrabold text-[#16A34A] mt-0.5 tabular-nums">
                        ₹{m.product.price.toLocaleString('en-IN')} • Qty: {m.product.qty}
                      </p>
                      {m.product.description && (
                        <p className="text-xs text-neutral-500 mt-1">{m.product.description}</p>
                      )}
                    </div>
                  )}

                  <p>{m.text}</p>

                  {!isAdmin && m.actionStatus === 'pending' && (
                    <div className="flex gap-2 mt-3">
                      <NKButton
                        size="sm"
                        variant="success"
                        onClick={() => confirmChatOrder(m.id)}
                      >
                        <Check size={14} /> Order Confirmed ✓
                      </NKButton>
                      <NKButton
                        size="sm"
                        variant="danger"
                        onClick={() => setDeclineTargetId(m.id)}
                      >
                        <X size={14} /> Decline
                      </NKButton>
                    </div>
                  )}

                  {!isAdmin && m.actionStatus === 'confirmed' && (
                    <p className="mt-2 text-xs font-bold text-[#16A34A]">
                      Order Confirmed ✓ ({m.orderId})
                    </p>
                  )}
                  {!isAdmin && m.actionStatus === 'declined' && (
                    <p className="mt-2 text-xs font-bold text-[#E50914]">✕ Order Declined</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {declineTargetId && (
          <div className="p-3 bg-red-50 border-t border-red-200 flex items-center gap-2">
            <input
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              className="flex-1 px-3 py-1.5 rounded-lg border border-red-300 text-xs bg-white"
              placeholder="Enter decline reason..."
            />
            <NKButton
              size="sm"
              variant="danger"
              onClick={() => {
                declineChatOrder(declineTargetId, declineReason);
                setDeclineTargetId(null);
              }}
            >
              Confirm Decline
            </NKButton>
            <NKButton size="sm" variant="outline" onClick={() => setDeclineTargetId(null)}>
              Cancel
            </NKButton>
          </div>
        )}

        <form onSubmit={handleSend} className="p-3 bg-white border-t border-[#E0E0E0] flex gap-2">
          <input
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a message..."
            className="flex-1 px-4 py-2 rounded-xl bg-[#F4F4F4] border border-[#E0E0E0] text-sm focus:outline-none focus:border-[#E50914]"
          />
          <NKButton type="submit">
            <Send size={15} /> Send
          </NKButton>
        </form>
      </div>
    </div>
  );
}
