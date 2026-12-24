import type {
  Equipment,
  EquipmentInput
} from "@/types/equipment";

async function request<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`/api${url}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers
    }
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.message || "Request failed"
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export function getEquipment(signal?: AbortSignal) {
  return request<Equipment[]>("/equipment", { signal });
}

export function addEquipment(data: EquipmentInput) {
  return request<Equipment>("/equipment", {
    method: "POST",
    body: JSON.stringify(data)
  });
}

export function updateEquipment(
  id: string,
  data: Partial<EquipmentInput>
) {
  return request<Equipment>(`/equipment/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data)
  });
}

export function deleteEquipment(id: string) {
  return request<void>(`/equipment/${id}`, {
    method: "DELETE"
  });
}