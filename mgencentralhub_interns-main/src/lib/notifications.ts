// notifications.ts
export interface Notification {
  id: number;
  message: string;
  created_at: string;
  is_read: boolean;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

export const sendNotification = async (
  token: string,
  data: { message: string; type?: string }
) => {
  try {
    const res = await fetch(`${API_BASE}/notifications/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error("Failed to send notification");
  } catch (err) {
    console.error("Failed to send notification:", err);
  }
};


export async function fetchNotifications(token: string): Promise<Notification[]> {
  const res = await fetch(`${API_BASE}/notifications/`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) throw new Error("Failed to fetch notifications");

  const data: Notification[] = await res.json();
  return data;
}

