import { useEffect, useState } from 'react'
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery
} from "@tanstack/react-query";
import './App.css'
import OneSignal from "react-onesignal";
import updatePushNotificationTokenApi from "./api/updateNotificationToken";
import getUserIdentityTokenApi from "./api/getUserIdentityTokenApi";


type OneSignal = {
  previous: {
    id?: string | null,
    token?: string | null
  },
  current: {
    id?: string | null,
    token?: string | null
  }
}

const queryClient = new QueryClient();

function NotificationHandler() {
  const [ subscriptionId, setSubscriptionId ] = useState<string | null | undefined>(null)

  const getOneSignalId = useQuery({
    queryKey: ["getUserIdentityTokenApi", subscriptionId],
    queryFn: () => getUserIdentityTokenApi({ id: subscriptionId ?? null }),
    enabled: !!subscriptionId
  });

  const updateMutation = useMutation({
    mutationFn: updatePushNotificationTokenApi,
  });

  OneSignal.User.PushSubscription.addEventListener('change', Event => {
    updateOneSignalNotificationIdHandler(Event)
  });
  
  async function updateOneSignalNotificationIdHandler(onesignal_data: OneSignal) {
    const subId = onesignal_data?.current?.id
    setSubscriptionId(subId)
  }

  useEffect(() => {
    if(subscriptionId ) {
      const oneSignalId = getOneSignalId?.data && getOneSignalId?.data?.identity?.onesignal_id
      updateMutation.mutate(oneSignalId);
    }
  }, [getOneSignalId?.data])

  return null;
}

function App() {

  return (
    <div className="min-h-screen font-Inter antialiased">
      <QueryClientProvider client={queryClient}>
          <div className="min-h-screen font-Inter antialiased">
            <BrowserRouter>
              <NotificationHandler />
              <AppRoutes />
            </BrowserRouter>
          </div>
        </QueryClientProvider>
    </div>
  )
}

export default App
