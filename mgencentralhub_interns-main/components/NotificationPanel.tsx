"use client";

import React, { useEffect, useState } from "react";
import { 
  Bell, 
  CheckCheck, 
  Trash2, 
  Check, 
  Loader2,
  X,
  ChevronRight,
  AlertCircle
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import api from "@/src/lib/api";

interface Notification {
  id: number;
  message: string;
  created_at: string;
  is_read: boolean;
}

interface NotificationPanelProps {
  role: "admin" | "employee" | "it_employee" | "hr_employee";
  onNotificationsUpdate?: () => void;
}

export default function NotificationPanel({ role, onNotificationsUpdate }: NotificationPanelProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [selected, setSelected] = useState<number[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchNotifications = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await api.get("/notifications/");
      setNotifications(res.data);

      if (onNotificationsUpdate) {
        onNotificationsUpdate();
      }

      window.dispatchEvent(new CustomEvent("notifications-sync", {
        detail: res.data
      }));
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const triggerUpdate = () => {
    if (onNotificationsUpdate) {
      onNotificationsUpdate();
    }
    window.dispatchEvent(new Event("notifications-force-refresh"));
  };

  useEffect(() => {
    fetchNotifications();

    const handleSync = (e: any) => {
      if (e.detail) {
        setNotifications(e.detail);
      }
    };

    const handleForceRefresh = async () => {
      await new Promise((resolve) => setTimeout(resolve, 100));
      fetchNotifications(true);
    };

    window.addEventListener("notifications-sync", handleSync);
    window.addEventListener("notifications-force-refresh", handleForceRefresh);

    return () => {
      window.removeEventListener("notifications-sync", handleSync);
      window.removeEventListener("notifications-force-refresh", handleForceRefresh);
    };
  }, []);

  const markAsRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      window.dispatchEvent(new Event("notifications-force-refresh"));
      triggerUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    try {
      setIsMarkingAll(true);
      await api.patch("/notifications/mark-all-read/");
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      window.dispatchEvent(new Event("notifications-force-refresh"));
      triggerUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setIsMarkingAll(false);
    }
  };

  const deleteOne = async (id: number) => {
    setDeletingId(id);
    const updatedNotifications = notifications.filter((n) => n.id !== id);
    setNotifications(updatedNotifications);
    setSelected((prev) => prev.filter((notificationId) => notificationId !== id));

    window.dispatchEvent(new CustomEvent("notifications-sync", {
      detail: updatedNotifications
    }));

    try {
      await api.delete(`/notifications/${id}/`);
      if (onNotificationsUpdate) {
        onNotificationsUpdate();
      }
    } catch (err) {
      console.error("Failed to delete notification:", err);
      fetchNotifications(true);
    } finally {
      setDeletingId(null);
    }
  };

  const deleteSelected = async () => {
    const selectedIds = [...selected];
    const updatedNotifications = notifications.filter((n) => !selected.includes(n.id));
    setNotifications(updatedNotifications);
    setSelected([]);
    setIsSelecting(false);

    window.dispatchEvent(new CustomEvent("notifications-sync", {
      detail: updatedNotifications
    }));

    try {
      await api.post("/notifications/bulk-delete/", {
        notification_ids: selectedIds
      });
      if (onNotificationsUpdate) {
        onNotificationsUpdate();
      }
    } catch (err) {
      console.error("Failed to delete selected notifications:", err);
      fetchNotifications(true);
    }
  };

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
<Card className="w-full max-w-[320px] p-0 border-0 shadow-none rounded-none bg-white dark:bg-gray-900">

      {/* Header */}
      <CardHeader className="py-4 px-5 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <Bell className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <CardTitle className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              Notifications
            </CardTitle>
          </div>
          {unreadCount > 0 && (
            <Badge variant="secondary" className="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-0 px-2 py-0.5 text-xs font-medium">
              {unreadCount} new
            </Badge>
          )}
        </div>
      </CardHeader>

      {/* Mark All as Read Button - Always visible when there are unread notifications */}
      {notifications.length > 0 && unreadCount > 0 && !isSelecting && (
        <div className="px-2 py-3 border-b border-gray-100 dark:border-gray-800">
          <Button
            variant="ghost"
            size="sm"
            onClick={markAllAsRead}
            disabled={isMarkingAll}
            className="w-full h-2 max-h-2 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 flex items-center justify-center gap-2"
          >
            {isMarkingAll ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CheckCheck className="w-3.5 h-3.5" />
            )}
            Mark all as read
          </Button>
        </div>
      )}

      {/* Selection Mode Header */}
      {isSelecting && (
        <div className="px-5 py-3 bg-blue-50 dark:bg-blue-900/20 border-b border-blue-100 dark:border-blue-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSelectAll}
              className="h-7 px-2 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-800/30"
            >
              {selected.length === notifications.length ? 'Deselect all' : 'Select all'}
            </Button>
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
              {selected.length} selected
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={cancelSelectionMode}
              className="h-7 w-7 p-0 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <X className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={deleteSelected}
              disabled={selected.length === 0}
              className="h-7 px-2 text-xs text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-900/20 disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              Delete
            </Button>
          </div>
        </div>
      )}

      {/* Notifications List */}
<ScrollArea className="h-[250px] sm:h-[260px]">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 px-5">
              <Loader2 className="w-8 h-8 text-gray-300 dark:text-gray-600 animate-spin mb-3" />
              <p className="text-sm text-gray-500 dark:text-gray-400">Loading notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-5">
              <div className="w-12 h-12 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
                <Bell className="w-6 h-6 text-gray-400 dark:text-gray-500" />
              </div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">All caught up!</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                No new notifications at the moment
              </p>y
            </div>
          ) : (
            <div className="divide-y text-[2px] divide-gray-100 dark:divide-gray-800">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`
                    group relative items-center transition-all duration-200
                    ${!notification.is_read && !isSelecting ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}
                    ${selected.includes(notification.id) ? 'bg-blue-50 dark:bg-blue-900/20' : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'}
                  `}
                >
                  <div className="px-5 py-4">
                    <div className="flex items-start gap-3">
                      {/* Selection Checkbox */}
                      {isSelecting && (
                        <button
                          onClick={() => toggleSelect(notification.id)}
                          className={`
                            flex-shrink-0 w-5 h-5 rounded border-2 mt-0.5 transition-all
                            ${selected.includes(notification.id)
                              ? 'bg-blue-500 border-blue-500 hover:bg-blue-600'
                              : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'
                            }
                          `}
                        >
                          {selected.includes(notification.id) && (
                            <Check className="w-4 h-4 text-white" />
                          )}
                        </button>
                      )}

                      {/* Icon */}
                      <div className={`
                        relative flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center overflow-visible
                        ${!notification.is_read && !isSelecting
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                        }
                      `}>
                        {!notification.is_read && !isSelecting ? (
                          <AlertCircle className="w-4 h-4" />
                        ) : (
                          <Bell className="w-4 h-4" />
                        )}
                        {!notification.is_read && !isSelecting && (
                          <span className="absolute -left-1 -top-1 w-2.5 h-2.5 rounded-full bg-blue-900" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className={`
                              text-xs mb-1 break-words pr-1
                              ${!notification.is_read && !isSelecting
                                ? 'font-semibold text-gray-900 dark:text-gray-100'
                                : 'font-medium text-gray-700 dark:text-gray-300'
                              }
                            `}>
                              {notification.message}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {new Date(notification.created_at).toLocaleString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>

                          {/* Actions - Always visible on hover */}
                          {!isSelecting && (
                            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                              {!notification.is_read && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    markAsRead(notification.id);
                                  }}
                                  className="h-7 w-7 p-0 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteOne(notification.id);
                                }}
                                disabled={deletingId === notification.id}
                                className="h-7 w-7 p-0 text-gray-500 hover:text-rose-600 dark:text-gray-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                              >
                                {deletingId === notification.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5" />
                                )}
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Unread indicator dot moved into icon */}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </ScrollArea>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="flex items-center justify-between">
          {!isSelecting ? (
            <>
              <Link
                href={`/${role}/notifications`}
                className="inline-flex items-center text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
              >
                View all notifications
                <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </Link>
              {notifications.length > 0 && (
                <Button
                  size="sm"
                  onClick={startSelectionMode}
                  className="h-7 px-2 text-xs text-white bg-blue-600 dark:border-gray-700 hover:bg-blue-700 dark:hover:bg-blue-700"
                >
                  Select multiple
                </Button>
              )}
            </>
          ) : (
            <div className="w-full flex justify-end">
              <Button
                size="sm"
                onClick={cancelSelectionMode}
                className="h-7 px-3 text-xs bg-blue-600 text-white dark:hover:bg-blue-700 hover:bg-blue-700"
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
