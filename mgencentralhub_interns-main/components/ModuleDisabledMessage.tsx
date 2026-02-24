// components/ModuleDisabledMessage.tsx
import { AlertCircle, Lock, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface ModuleDisabledMessageProps {
  moduleName: string;
  message?: string;
  showIcon?: boolean;
  className?: string;
  showLogout?: boolean;
  onLogout?: () => void | Promise<void>;
}

export default function ModuleDisabledMessage({
  moduleName,
  message,
  showIcon = true,
  className = "",
  showLogout = false,
  onLogout,
}: ModuleDisabledMessageProps) {
  const defaultMessage = `The ${moduleName} module is currently disabled by the system administrator.`;

  const handleLogout = async () => {
    if (onLogout) {
      await onLogout();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col items-center justify-center min-h-[400px] p-8 ${className}`}
    >
      <div className="max-w-md w-full bg-gray-50 dark:bg-gray-800 rounded-lg border-2 border-gray-200 dark:border-gray-700 p-8 text-center">
        {showIcon && (
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-orange-500/20 dark:bg-orange-400/20 blur-xl rounded-full"></div>
              <div className="relative bg-orange-100 dark:bg-orange-900/30 p-4 rounded-full">
                <Lock className="w-12 h-12 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </div>
        )}

        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3">
          Module Disabled
        </h2>

        <div className="flex items-start gap-2 mb-4 text-left bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
          <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-gray-700 dark:text-gray-300">
            {message || defaultMessage}
          </p>
        </div>

        {showLogout && (
          <Button
            onClick={handleLogout}
            className="w-full bg-red-500 hover:bg-red-600 text-white mt-6"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Log Out
          </Button>
        )}

      </div>
    </motion.div>
  );
}
