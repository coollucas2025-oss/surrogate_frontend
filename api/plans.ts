import { apiClient } from "@/utils/api";

// Get all agency plans
export const getAgencyPlans = async () => {
  try {
    const response = await apiClient.get("/plans/agencies");
    return response.data;
  } catch (error) {
    console.error("Error fetching agency plans:", error);
    throw error;
  }
};

// Get all parent plans
export const getParentPlans = async () => {
  try {
    const response = await apiClient.get("/plans/parents");
    return response.data;
  } catch (error) {
    console.error("Error fetching parent plans:", error);
    throw error;
  }
};

// Get Elite plan configuration
export const getEliteConfig = async () => {
  try {
    const response = await apiClient.get("/plans/elite-config");
    return response.data;
  } catch (error) {
    console.error("Error fetching elite config:", error);
    throw error;
  }
};

// Join Elite plan waitlist
export const joinEliteWaitlist = async (data: { fullName: string; email: string; elitePlanId: number }) => {
  try {
    const response = await apiClient.post("/plans/elite-waitlist", data);
    return response.data;
  } catch (error) {
    console.error("Error joining elite waitlist:", error);
    throw error;
  }
}; 