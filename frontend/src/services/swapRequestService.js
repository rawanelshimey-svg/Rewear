import { API_BASE as REWEAR_API_BASE } from "../apiConfig";
const API_URL = `${REWEAR_API_BASE}/swaps`;

const getHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`
});

const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// 1. Send a swap request
export const createSwapRequest = async (requestData) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(requestData)
  });

  return handleResponse(response);
};

// 2. Get all sent requests
export const getSentRequests = async () => {
  const response = await fetch(`${API_URL}/sent`, {
    method: "GET",
    headers: getHeaders()
  });

  return handleResponse(response);
};

// 3. Edit a pending request
export const updateSwapRequest = async (id, requestData) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify(requestData)
  });

  return handleResponse(response);
};

// 4. Cancel a pending request
export const cancelSwapRequest = async (id) => {
  const response = await fetch(`${API_URL}/${id}/cancel`, {
    method: "PATCH",
    headers: getHeaders()
  });

  return handleResponse(response);
};