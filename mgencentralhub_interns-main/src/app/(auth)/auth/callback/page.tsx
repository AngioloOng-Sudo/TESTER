"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { useAuth } from "@/src/contexts/AuthContext";

function MicrosoftCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginWithTokens } = useAuth();

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Authenticating with Microsoft...");

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const access = searchParams.get("access");
        const refresh = searchParams.get("refresh");
        const sessionId = searchParams.get("session_id");
        const error = searchParams.get("error");

        if (error) {
          setStatus("error");
          setMessage(decodeURIComponent(error));
          return;
        }

        if (!access || !refresh || !sessionId) {
          setStatus("error");
          setMessage("Missing authentication data from server.");
          return;
        }

        setMessage("Authenticated. Setting up your secure session...");

        localStorage.setItem("session_id", sessionId);
        await loginWithTokens(access, refresh);

        setStatus("success");
        setMessage("Successfully authenticated.");
      } catch (error: any) {
        console.error("Microsoft callback failed.");
        setStatus("error");

        if (error?.response?.status === 401) {
          setMessage("Authentication failed. Please try again.");
        } else if (error?.response?.data?.detail) {
          setMessage(error.response.data.detail);
        } else {
          setMessage("An unexpected error occurred during authentication.");
        }
      }
    };

    handleCallback();
  }, [searchParams, loginWithTokens]);

  return (
    <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-3xl shadow-sm p-8 md:p-12">
        <div className="flex flex-col items-center justify-center text-center space-y-6">
          {status === "loading" && <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />}
          {status === "success" && <CheckCircle className="w-16 h-16 text-green-600" />}
          {status === "error" && <XCircle className="w-16 h-16 text-red-600" />}

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {status === "loading" && "Signing you in..."}
            {status === "success" && "Success"}
            {status === "error" && "Authentication Failed"}
          </h1>

          <p className="text-gray-600 dark:text-gray-300 text-sm">{message}</p>

          {status === "error" && (
            <button
              onClick={() => router.replace("/loginPage")}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Login
            </button>
          )}

          {status === "loading" && (
            <div className="flex space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MicrosoftCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-3xl shadow-sm p-8 md:p-12">
            <div className="flex flex-col items-center justify-center text-center space-y-6">
              <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Loading...</h1>
            </div>
          </div>
        </div>
      }
    >
      <MicrosoftCallbackContent />
    </Suspense>
  );
}
