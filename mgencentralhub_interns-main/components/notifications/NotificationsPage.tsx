// components/notifications/NotificationsPage.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  ArrowLeft,
  CheckCircle,
  Trash2,
  Edit,
  Plus,
  Filter,
  Search,
  X,
  Clock,
  User,
  Database,
  Check,
  Info,
  RefreshCw
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import api from "@/src/lib/api";
import Navbar from "@/components/Navbar";
import AdminBreadcrumb from "@/components/admin/AdminBreadcrumb";
import { useBreadcrumb } from "@/src/hooks/useBreadcrumb";
import { useTheme } from "@/components/useTheme";
import EmployeeBreadcrumb from "@/components/employee/EmployeeBreadcrumb";

interface Notification {
  id: number;
  message: string;
  created_at: string;
  is_read: boolean;
  notification_type?: 'system_added' | 'system_updated' | 'system_deleted';
  system_name?: string;
  actor_name?: string;
  priority?: 'low' | 'medium' | 'high';
}

// jerwin code - Modified to accept role as prop instead of from params
interface NotificationsPageProps {
  role: "admin" | "employee" | "it_employee" | "hr_employee";
}
// jerwin code end

type FilterType = 'all' | 'unread' | 'system_added' | 'system_updated' | 'system_deleted';

// jerwin code - Changed from { params } to { role }
export default function NotificationsPage({ role }: NotificationsPageProps) {
  // jerwin code end
  const router = useRouter();
  const { theme } = useTheme();

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useBreadcrumb("Notifications");

  const [notifications, setNotifications] = useState<Notification[]>([]);

  // UPDATED: Initialized to false so it doesn't default to loading state
  const [loading, setLoading] = useState(false);

  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedNotifications, setSelectedNotifications] = useState<number[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Mock data for testing - replace with actual API call
  const mockNotifications: Notification[] = [
    {
      id: 1,
      message: "System 'Payroll Portal' has been added",
      created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
      is_read: false,
      notification_type: 'system_added',
      system_name: 'Payroll Portal',
      actor_name: 'John Doe',
      priority: 'medium'
    },
    {
      id: 2,
      message: "System 'HR Management' has been updated",
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      is_read: false,
      notification_type: 'system_updated',
      system_name: 'HR Management',
      actor_name: 'Jane Smith',
      priority: 'low'
    },
    {
      id: 3,
      message: "System 'IT Helpdesk' has been deleted",
      created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
      is_read: true,
      notification_type: 'system_deleted',
      system_name: 'IT Helpdesk',
      actor_name: 'Admin User',
      priority: 'high'
    },
    {
      id: 4,
      message: "Scheduled maintenance for 'Email System'",
      created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
      is_read: false,
      notification_type: 'system_updated',
      system_name: 'Email System',
      actor_name: 'System Admin',
      priority: 'medium'
    },
    {
      id: 5,
      message: "New feature added to 'Document Management'",
      created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
      is_read: true,
      notification_type: 'system_added',
      system_name: 'Document Management',
      actor_name: 'Product Team',
      priority: 'low'
    },
    {
      id: 6,
      message: "General system update completed",
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
      is_read: true,
      actor_name: 'System Team',
      priority: 'medium'
    },
  ];

  const fetchNotifications = async () => {
    try {
      // setLoading(true); // UPDATED: Commented out to prevent flicker
      // Try to fetch from API first
      try {
        const response = await api.get("/notifications/");
        const notificationsData = response.data;
        setNotifications(notificationsData);
      } catch (error) {
        // If API fails, use mock data
        console.log("Using mock notifications data");
        setNotifications(mockNotifications);
      }

      // Calculate unread count from current notifications
      const unread = notifications.filter((n: Notification) => !n.is_read).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
      // Fallback to mock data
      setNotifications(mockNotifications);
    } finally {
      setLoading(false);
    }
  };

  // FRONTEND-ONLY mark as read function
  const handleMarkAsRead = (notificationId: number) => {
    setNotifications(prev =>
      prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
    );

    // Update unread count
    setUnreadCount(prev => Math.max(0, prev - 1));

    // Remove from selected if it was selected
    setSelectedNotifications(prev => prev.filter(id => id !== notificationId));

    // Optional: Show success feedback
    console.log(`Notification ${notificationId} marked as read`);
  };

  // FRONTEND-ONLY mark all as read function
  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    setUnreadCount(0);
    setSelectedNotifications([]);

    // Optional: Show success feedback
    console.log("All notifications marked as read");
  };

  // FRONTEND-ONLY delete notification function
  const handleDeleteNotification = (notificationId: number) => {
    const notificationToDelete = notifications.find(n => n.id === notificationId);
    const wasUnread = notificationToDelete?.is_read === false;

    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    setSelectedNotifications(prev => prev.filter(id => id !== notificationId));

    // Update unread count if the deleted notification was unread
    if (wasUnread) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }

    // Optional: Show success feedback
    console.log(`Notification ${notificationId} deleted`);
  };

  // FRONTEND-ONLY delete selected function
  const handleDeleteSelected = () => {
    const deletedCount = selectedNotifications.length;
    const unreadDeleted = notifications.filter(n =>
      selectedNotifications.includes(n.id) && !n.is_read
    ).length;

    setNotifications(prev => prev.filter(n => !selectedNotifications.includes(n.id)));
    setSelectedNotifications([]);
    setIsSelecting(false);

    // Update unread count
    setUnreadCount(prev => Math.max(0, prev - unreadDeleted));

    // Optional: Show success feedback
    console.log(`${deletedCount} notifications deleted`);
  };

  const toggleSelectNotification = (id: number) => {
    setSelectedNotifications(prev =>
      prev.includes(id) ? prev.filter(notificationId => notificationId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map(n => n.id));
    }
  };

  const startSelectionMode = () => {
    setIsSelecting(true);
    setSelectedNotifications([]);
  };

  const cancelSelectionMode = () => {
    setIsSelecting(false);
    setSelectedNotifications([]);
  };

  const getNotificationIcon = (type?: string) => {
    switch (type) {
      case 'system_added':
        return <Plus className="h-4 w-4" />;
      case 'system_updated':
        return <Edit className="h-4 w-4" />;
      case 'system_deleted':
        return <Trash2 className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  const getNotificationIconColor = (type?: string, isRead: boolean = false) => {
    if (isRead) return "text-gray-500 dark:text-gray-400";

    switch (type) {
      case 'system_added':
        return "text-emerald-600 dark:text-emerald-400";
      case 'system_updated':
        return "text-blue-600 dark:text-blue-400";
      case 'system_deleted':
        return "text-rose-600 dark:text-rose-400";
      default:
        return "text-gray-600 dark:text-gray-400";
    }
  };

  const getNotificationIconBg = (type?: string, isRead: boolean = false) => {
    if (isRead) return "bg-gray-100 dark:bg-gray-800";

    switch (type) {
      case 'system_added':
        return "bg-emerald-100 dark:bg-emerald-900/30";
      case 'system_updated':
        return "bg-blue-100 dark:bg-blue-900/30";
      case 'system_deleted':
        return "bg-rose-100 dark:bg-rose-900/30";
      default:
        return "bg-gray-100 dark:bg-gray-800";
    }
  };

  const getTypeBadge = (type?: string) => {
    switch (type) {
      case 'system_added':
        return <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800">Added</Badge>;
      case 'system_updated':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800">Updated</Badge>;
      case 'system_deleted':
        return <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800">Deleted</Badge>;
      default:
        return null;
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 24) {
      if (diffInHours === 0) {
        const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
        return diffInMinutes <= 1 ? "Just now" : `${diffInMinutes}m ago`;
      }
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return diffInDays === 1 ? "1 day ago" : `${diffInDays} days ago`;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDetailedTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const filteredNotifications = notifications.filter(notification => {
    if (filter !== 'all') {
      if (filter === 'unread' && notification.is_read) return false;
      if (filter !== 'unread' && notification.notification_type !== filter) return false;
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        notification.message.toLowerCase().includes(query) ||
        (notification.system_name && notification.system_name.toLowerCase().includes(query)) ||
        (notification.actor_name && notification.actor_name.toLowerCase().includes(query))
      );
    }

    return true;
  });


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar role={role as "admin" | "employee" | "it_employee" | "hr_employee"} />
      <div className="container mx-auto px-4 py-8 max-w-7xl pt-24">
        {role === 'admin' && <AdminBreadcrumb className="mb-4" />}
        {role !== 'admin' && <EmployeeBreadcrumb className="mb-4" />}
        {/* Header - Responsive Layout */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6 mb-0 sm:mb-2">
          <div className="flex flex-col sm:flex-row items-start sm:items-start space-y-4 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
            <div className="space-y-1 text-center sm:text-left w-full sm:w-auto">
              <div className="flex items-center justify-center sm:justify-start gap-3">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  Notifications
                </h1>

                {/* Info Icon with Tooltip - Hidden on mobile, visible on sm+ */}
                <div className="relative group hidden sm:flex items-center">
                  <Info className="h-5 w-5 text-gray-400 hover:text-gray-900 dark:hover:text-white cursor-help transition-colors" />

                  {/* Tooltip Content */}
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 w-max max-w-[250px] px-3 py-2 bg-gray-800 text-white text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                    Stay updated with system activities and alerts
                    {/* Arrow */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 -ml-1 border-4 border-transparent border-r-gray-800"></div>
                  </div>
                </div>

                {unreadCount > 0 && (
                  <Badge className="bg-blue-500 hover:bg-blue-600 text-white px-2.5 py-0.5 rounded-full animate-pulse">
                    {unreadCount} new
                  </Badge>
                )}
              </div>

              {/* Previous Description <p> tag removed as requested */}
            </div>
          </div>

          {/* Top Controls - Stacked and Centered on Mobile */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto justify-center">
            {isSelecting ? (
              <div className="flex items-center gap-2">
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-3">
                {unreadCount > 0 && (
                  <Button
                    onClick={handleMarkAllAsRead}
                    variant="outline"
                    className="h-9 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark all read
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Filters and Search - Responsive Layout */}
        <Card className="mt-1 sm:mt-0 mb-4 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-800/50 shadow-sm">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search Bar */}
              <div className="relative flex-1 w-full">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none z-10">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  placeholder="Search notifications..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute inset-y-0 right-0 flex items-center pr-3"
                  >
                    <X className="h-4 w-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                  </button>
                )}
              </div>

              {/* Quick Filters - Centered on Mobile */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <Tabs value={filter} onValueChange={(value) => setFilter(value as FilterType)} className="w-auto">
                  <TabsList className="bg-gray-100 dark:bg-gray-800 p-1">
                    <TabsTrigger
                      value="all"
                      className="data-[state=active]:bg-blue-600 data-[state=active]:text-white dark:data-[state=active]:bg-blue-600 dark:data-[state=active]:text-white px-3 py-1.5"
                    >
                      All
                    </TabsTrigger>
                    <TabsTrigger
                      value="unread"
                      className="data-[state=active]:bg-blue-600 data-[state=active]:text-white dark:data-[state=active]:bg-blue-600 dark:data-[state=active]:text-white px-3 py-1.5"
                    >
                      Unread
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications List */}
        <Card className="bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm border border-gray-200/50 dark:border-gray-800/50 shadow-sm overflow-hidden">
          <CardHeader className="p-4 sm:p-3 pb-0 border-b border-gray-200/50 dark:border-gray-800/50">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-0">
              <div className="text-center sm:text-left">
                <CardTitle className="text-lg dark:text-gray-100">
                  {filter === 'all' && 'All Notifications'}
                  {filter === 'unread' && 'Unread Notifications'}
                  {filter === 'system_added' && 'Added Notifications'}
                  {filter === 'system_updated' && 'Updated Notifications'}
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  {filteredNotifications.length} notification{filteredNotifications.length !== 1 ? 's' : ''}
                  {filter !== 'all' && ` • Filtered by ${filter.replace('_', ' ')}`}
                </CardDescription>
              </div>

              {filteredNotifications.length > 0 && !isSelecting && (
                <div className="flex items-center gap-3">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          onClick={() => window.location.reload()}
                          variant="outline"
                          className="h-7 w-7 p-0 bg-white hover:bg-slate-100 dark:bg-slate-900/40 dark:hover:bg-slate-800/60  border-blue-500/50 dark:border-blue-400/50 text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-all"
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        <p>Refresh</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              )}
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-300px)]">
              {filteredNotifications.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <Bell className="h-10 w-10 text-gray-300 dark:text-gray-700" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                    {searchQuery || filter !== 'all'
                      ? 'No notifications found'
                      : 'No notifications yet'}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                    {searchQuery || filter !== 'all'
                      ? 'Try changing your search or filter criteria'
                      : 'Notifications will appear here when there are system updates or activities.'}
                  </p>
                </div>
              ) : (
                <div className="p-1">
                  {filteredNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`
                        group relative transition-all duration-200
                        ${!notification.is_read ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}
                        px-4 py-3 hover:bg-gray-50/80 dark:hover:bg-gray-800/30 border-b border-gray-100/50 dark:border-gray-800/50 last:border-0
                        ${selectedNotifications.includes(notification.id)
                          ? 'bg-blue-50 dark:bg-blue-900/20'
                          : ''
                        }
                      `}
                      onClick={(e) => {
                        if (isSelecting) {
                          toggleSelectNotification(notification.id);
                          return;
                        }

                        if ((e.target as HTMLElement).closest('button, input, a')) return;
                      }}
                    >
                      <div className="flex items-start gap-3">
                        {/* Selection Checkbox */}
                        {isSelecting && (
                          <div
                            className="flex-shrink-0 cursor-pointer mt-0.5"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSelectNotification(notification.id);
                            }}
                          >
                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors
                              ${selectedNotifications.includes(notification.id)
                                ? 'bg-blue-500 border-blue-500'
                                : 'border-gray-300 dark:border-gray-600 hover:border-blue-500'
                              }`}
                            >
                              {selectedNotifications.includes(notification.id) && (
                                <Check className="w-3 h-3 text-white" />
                              )}
                            </div>
                          </div>
                        )}

                        {/* Notification Icon */}
                        <div className="flex-shrink-0 mt-0">
                          <div className={`
    w-8 h-8 
    rounded-full flex items-center justify-center
    ${getNotificationIconBg(notification.notification_type, notification.is_read)}
  `}>
                            <div className={getNotificationIconColor(notification.notification_type, notification.is_read)}>
                              {getNotificationIcon(notification.notification_type)}
                            </div>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              {/* Message */}
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <p className={`
          font-medium text-sm
          ${notification.is_read
                                    ? 'text-gray-700 dark:text-gray-300'
                                    : 'text-gray-900 dark:text-gray-100'
                                  }
        `}>
                                  {notification.message}
                                </p>
                              </div>

                              {/* Compact view details */}
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {formatTime(notification.created_at)}
                                </span>

                                {notification.system_name && (
                                  <>
                                    <Separator orientation="vertical" className="h-3 hidden sm:block" />
                                    <span className="flex items-center gap-1 dark:text-gray-300">
                                      <Database className="h-3 w-3" />
                                      {notification.system_name}
                                    </span>
                                  </>
                                )}

                                {notification.actor_name && (
                                  <>
                                    <Separator orientation="vertical" className="h-3 hidden sm:block" />
                                    <span className="flex items-center gap-1 dark:text-gray-300">
                                      <User className="h-3 w-3" />
                                      {notification.actor_name}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-1 flex-shrink-0">
                              {/* Time for when no system_name or actor_name */}
                              {!notification.system_name && !notification.actor_name && (
                                <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                  {formatTime(notification.created_at)}
                                </span>
                              )}

                              {/* Mark as read button */}
                              {!notification.is_read && !isSelecting && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    await handleMarkAsRead(notification.id);
                                  }}
                                  className="h-6 text-xs bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 px-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                                >
                                  <CheckCircle className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Unread Indicator */}
                        {!notification.is_read && (
                          <div className="flex-shrink-0">
                            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse dark:bg-blue-400"></div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>

          {/* Footer Actions - Responsive */}
          {filteredNotifications.length > 0 && (
            <div className="border-t border-gray-200/50 dark:border-gray-800/50 px-4 sm:px-6 py-3 bg-gray-50/50 dark:bg-gray-900/50">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-0">
                <div className="text-xs text-gray-600 dark:text-gray-400 text-center sm:text-left">
                  {isSelecting ? (
                    <span>
                      {selectedNotifications.length} of {filteredNotifications.length} Selected Notification
                    </span>
                  ) : (
                    <span>
                      Showing {filteredNotifications.length} Notification{filteredNotifications.length !== 1 ? 's' : ''}
                      {filter !== 'all' && ` • Filtered by ${filter.replace('_', ' ')}`}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  {isSelecting ? (
                    <>
                      <Button
                        size="sm"
                        onClick={handleSelectAll}
                        className="bg-blue-600 hover:bg-blue-700 text-white border-0"
                      >
                        {selectedNotifications.length === filteredNotifications.length ? 'Deselect All' : 'Select All'}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleDeleteSelected}
                        disabled={selectedNotifications.length === 0}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete ({selectedNotifications.length})
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={cancelSelectionMode}
                        className="bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 border-0"
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        onClick={startSelectionMode}
                        className="bg-blue-600 hover:bg-blue-700 text-white border-0"
                      >
                        Select Multiple
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}