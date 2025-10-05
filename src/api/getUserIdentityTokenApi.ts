import axiosInstance from "../axios";
import { z } from "zod";

const outputSchema = z.object({
  identity: z.object({
    external_id: z.string().optional(),
    onesignal_id: z.string().optional()
  }),
});

const getUserIdentityTokenApi = async ({id}: {id: string | null}) => {
  const url = `https://api.onesignal.com/apps/${import.meta.env.VITE_ONE_SIGNAL_APP_ID}/subscriptions/${id}/user/identity`;
  const response = await axiosInstance.get(url)
  
  try {
    const parsedResponse = outputSchema.parse(response.data);
    return parsedResponse;
  } catch (_error) {
    console.info(_error)
  }
};

export default getUserIdentityTokenApi;