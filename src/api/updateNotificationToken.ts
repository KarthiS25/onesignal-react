import axiosInstance from "../axios";
import { z } from "zod";

const outputSchema = z.object({
  message: z.string(),
});


const updatePushNotificationTokenApi = async (token?: string) =>
{
  const url = `api/v1/update-push-token`;
  const response = await axiosInstance.put(url, {
    token
  });
  try
  {
    const parsedResponse = outputSchema.parse(response.data);
    return parsedResponse;
  } catch (_error)
  {
    return;
  }
};

export default updatePushNotificationTokenApi;
