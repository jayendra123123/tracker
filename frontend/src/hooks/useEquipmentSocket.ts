import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";

export function useEquipmentSocket() {
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = io({
      withCredentials: true
    });

    function refreshEquipment() {
      queryClient.invalidateQueries({
        queryKey: ["equipment"]
      });
    }

    function handleConnect() {
      setConnected(true);
      refreshEquipment();
    }

    function handleDisconnect() {
  setConnected(false);

  queryClient.invalidateQueries({
    queryKey: ["session"]
  });
}

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleDisconnect);

    socket.on("equipment:created", refreshEquipment);
    socket.on("equipment:updated", refreshEquipment);
    socket.on("equipment:deleted", refreshEquipment);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleDisconnect);

      socket.off("equipment:created", refreshEquipment);
      socket.off("equipment:updated", refreshEquipment);
      socket.off("equipment:deleted", refreshEquipment);

      socket.disconnect();
    };
  }, [queryClient]);

  return connected;
}