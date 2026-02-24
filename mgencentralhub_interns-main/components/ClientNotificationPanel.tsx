"use client";

import React, { useEffect, useState } from "react";
import { BellRing, CheckCircle, Trash2, Check } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import api from "@/src/lib/api";

interface Notification {
  id: number;
  message: string;
  created_at: string;
  is_read: boolean;
}

interface ClientNotificationPanelProps {
  
  onNotificationsUpdate?: () => void;
}

export default function ClientNotificationPanel({ onNotificationsUpdate }: ClientNotificationPanelProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<number[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);

  // Fetch notifications function (used when needed)
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.get("/notifications/client/");
      setNotifications(res.data);

      // Trigger parent update
      if (onNotificationsUpdate) {
        onNotificationsUpdate();
      }

      // Dispatch sync event for other components
      window.dispatchEvent(new CustomEvent("client-notifications-sync", {
        detail: res.data
      }));
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  const triggerUpdate = () => {
    // Trigger the callback to update parent component
    if (onNotificationsUpdate) {
      onNotificationsUpdate();
    }
    // Trigger a force refresh for all components
    window.dispatchEvent(new Event("client-notifications-force-refresh"));
  };

  // 🔴 REMOVE polling & subscribe to events instead
  useEffect(() => {
    // Initial fetch when component mounts
    fetchNotifications();

    // Listen for sync events from Navbar
    const handleSync = (e: any) => {
      if (e.detail) {
        setNotifications(e.detail);
      }
    };

    // Listen for force refresh events
    const handleForceRefresh = () => {
      fetchNotifications();
    };

    window.addEventListener("client-notifications-sync", handleSync);
    window.addEventListener("client-notifications-force-refresh", handleForceRefresh);

    // Cleanup
    return () => {
      window.removeEventListener("client-notifications-sync", handleSync);
      window.removeEventListener("client-notifications-force-refresh", handleForceRefresh);
    };
  }, []);

  // After marking as read
  const markAsRead = async (id: number) => {
    try {
      await api.patch(`/notifications/client/${id}/`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      // 🔄 Replace with force refresh event
      window.dispatchEvent(new Event("client-notifications-force-refresh"));
      triggerUpdate(); // Notify parent of update
    } catch (err) {
      console.error(err);
    }
  };

  // After marking all as read
  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/client/mark-all-read/");
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      // 🔄 Replace with force refresh event
      window.dispatchEvent(new Event("client-notifications-force-refresh"));
      triggerUpdate(); // Notify parent of update
    } catch (err) {
      console.error(err);
    }
  };

  // After deleting
  const deleteOne = async (id: number) => {
    try {
      await api.delete(`/notifications/client/${id}/`);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      // Remove from selected if it was selected
      setSelected((prev) => prev.filter((notificationId) => notificationId !== id));
      // 🔄 Replace with force refresh event
      window.dispatchEvent(new Event("client-notifications-force-refresh"));
      triggerUpdate(); // Notify parent of update
    } catch (err) {
      console.error(err);
    }
  };

  // After deleting selected
  const deleteSelected = async () => {
    try {
      await Promise.all(
        selected.map((id) => api.delete(`/notifications/client/${id}/`))
      );
      setNotifications((prev) => prev.filter((n) => !selected.includes(n.id)));
      setSelected([]);
      setIsSelecting(false);
      // 🔄 Replace with force refresh event
      window.dispatchEvent(new Event("client-notifications-force-refresh"));
      triggerUpdate(); // Notify parent of update
    } catch (err) {
      console.error(err);
    }
  };

  // Selection helper functions
  const toggleSelect = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selected.length === notifications.length) {
      setSelected([]);
    } else {
      setSelected(notifications.map((n) => n.id));
    }
  };

  const startSelectionMode = () => {
    setIsSelecting(true);
    setSelected([]);
  };

  const cancelSelectionMode = () => {
    setIsSelecting(false);
    setSelected([]);
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <Card className="w-80 shadow-2xl rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-800">
      <CardHeader className="py-3 px-4 border-b dark:border-gray-700 flex justify-between items-center">
        <CardTitle className="text-base font-semibold text-gray-800 dark:text-gray-100">
          Notifications
        </CardTitle>

        {unreadCount > 0 && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-blue-600 text-white animate-pulse">
            {unreadCount}
          </span>
        )}
      </CardHeader>

      {notifications.length > 0 && (
        <div className="flex justify-between px-4 py-2 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <Button size="sm" variant="ghost" onClick={markAllAsRead}>
            <CheckCircle className="w-4 h-4 mr-1" /> Mark all
          </Button>
          <Button size="sm" variant="ghost" onClick={deleteSelected} disabled={selected.length === 0}>
            <Trash2 className="w-4 h-4 mr-1" /> Delete ({selected.length})
          </Button>
        </div>
      )}

      <ScrollArea className="h-[300px]">
        <CardContent className="p-0">
          {loading ? (
            <p className="text-center text-sm text-gray-500 p-4">Loading...</p>
          ) : notifications.length === 0 ? (
            <p className="text-center text-sm text-gray-500 p-4">
              No notifications
            </p>
          ) : (
            notifications.map((n, index) => (
              <React.Fragment key={n.id}>
                <div
                  onClick={(e) => {
                    if (isSelecting) {
                      toggleSelect(n.id);
                      return;
                    }
                    if (!n.is_read) {
                      markAsRead(n.id);
                    }
                  }}
                  className={`flex items-start p-4 space-x-3 cursor-pointer 
                    ${!n.is_read
                      ? "bg-blue-50 dark:bg-blue-900/20"
                      : "hover:bg-gray-50 dark:hover:bg-gray-700"
                    }
                    ${selected.includes(n.id)
                      ? "bg-blue-100 dark:bg-blue-800/30"
                      : ""
                    }`}
                >
                  {isSelecting && (
                    <div className="flex-shrink-0 mt-1">
                      <div className={`w-4 h-4 rounded border flex items-center justify-center ${selected.includes(n.id)
                        ? 'bg-blue-500 border-blue-500'
                        : 'border-gray-300 dark:border-gray-600'
                        }`}>
                        {selected.includes(n.id) && (
                          <Check className="w-3 h-3 text-white" />
                        )}
                      </div>
                    </div>
                  )}

                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-white mt-1 ${n.is_read ? "bg-gray-400" : "bg-blue-500"
                      }`}
                  >
                    <BellRing className="w-4 h-4" />
                  </div>

                  <div className="flex-1">
                    <p
                      className={`text-sm ${n.is_read ? "font-medium" : "font-semibold"
                        }`}
                    >
                      {n.message}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(n.created_at).toLocaleString()}
                    </p>
                  </div>

                  {!n.is_read && !isSelecting && (
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 animate-pulse" />
                  )}

                  {!isSelecting && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteOne(n.id);
                      }}
                      className="h-6 w-6 p-0 text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 opacity-70 hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>

                {index < notifications.length - 1 && (
                  <Separator className="mx-4 dark:bg-gray-700" />
                )}
              </React.Fragment>
            ))
          )}
        </CardContent>
      </ScrollArea>

      <div className="p-3 border-t dark:border-gray-700 flex justify-between items-center">
        {isSelecting ? (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSelectAll}
              className="text-xs"
            >
              {selected.length === notifications.length ? 'Deselect All' : 'Select All'}
            </Button>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={cancelSelectionMode}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={deleteSelected}
                disabled={selected.length === 0}
                className="text-xs"
              >
                Delete ({selected.length})
              </Button>
            </div>
          </>
        ) : (
          <>
            {/* jerwin code */}
            <Link
              href="/client/notifications"
              className="text-xs font-medium text-blue-600 dark:text-blue-400"
            >
              View All
            </Link>
            {/* jerwin code end */}
            {notifications.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={startSelectionMode}
                className="text-xs"
              >
                Select Multiple
              </Button>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
