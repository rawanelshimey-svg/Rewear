import { API_BASE as REWEAR_API_BASE } from "./apiConfig";
const API = REWEAR_API_BASE;

// All private requests send the same JWT that Halla's login stores.
export async function case3Api(path, method = "GET", body) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  const data = await response.json();
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.assign("/login");
    }
    throw new Error(data.message || "Request failed");
  }
  return data;
}
