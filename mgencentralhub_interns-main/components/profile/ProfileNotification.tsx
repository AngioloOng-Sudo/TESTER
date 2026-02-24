"use client";

import { useState } from "react";
import { Bell, Save } from "lucide-react";

type Role = "admin" | "employee"  | "it_employee" | "hr_employee";

interface ProfileNotificationProps {
  role: Role;
}

export default function ProfileNotification(_: ProfileNotificationProps) {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);

return (
    <div className="bg-white dark:bg-gray-900 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors duration-300">
      <div className="p-4 sm:p-6 space-y-6">
        <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 text-center sm:text-left">
          Notification Preferences
        </h2>

        {/* Email Notifications - FIXED TOGGLE SIZE */}
        <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 sm:px-5 py-4 mb-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1 min-w-0 pr-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full shrink-0">
                <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm m-0">
                  Email Notifications
                </p>
                <p className="text-gray-600 dark:text-gray-400 text-sm mt-1 leading-snug">
                  Receive updates and alerts via email
                </p>
              </div>
            </div>
            
            {/* FIXED: Smaller toggle with proper white circle inside */}
            <button
              onClick={() => setEmailNotifications(!emailNotifications)}
              className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0  ${
                emailNotifications ? "bg-blue-100" : "bg-gray-300 dark:bg-gray-600"
              }`}
              aria-label="Toggle email notifications"
            >
              <span
                className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${
                  emailNotifications ? "left-5" : "left-0.5"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Push Notifications - FIXED TOGGLE SIZE */}
        <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 sm:px-5 py-4 mb-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1 min-w-0 pr-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full shrink-0">
                <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm m-0">
                  Push Notifications
                </p>
                <p className="text-gray-600 dark:text-gray-400 text-sm mt-1 leading-snug">
                  Get instant notifications on your device
                </p>
              </div>
            </div>

            {/* FIXED: Smaller toggle with proper white circle inside */}
            <button
              onClick={() => setPushNotifications(!pushNotifications)}
              className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 mt-0.5 ${
                pushNotifications ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
              }`}
              aria-label="Toggle push notifications"
            >
              <span
                className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${
                  pushNotifications ? "left-5" : "left-0.5"
                }`}
              />
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium text-sm h-10 px-6 py-3 rounded-md shadow-sm transition">
            <Save className="w-4 h-4" />
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
}