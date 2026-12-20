import { API_BASE as REWEAR_API_BASE } from "./apiConfig";

const API_URL = `${
  REWEAR_API_BASE
}/passport`;


// ==========================================
// AUTHENTICATED PASSPORT REQUESTS
// ==========================================

async function passportRequest(
  endpoint,
  options = {}
) {

  const token = localStorage.getItem("token");

  if (!token) {

    const error = new Error(
      "Please log in to access your passport."
    );

    error.status = 401;

    throw error;

  }

  const headers = {

    ...options.headers,

    Authorization: `Bearer ${token}`

  };

  if (options.body) {

    headers["Content-Type"] =
      "application/json";

  }

  const response = await fetch(

    `${API_URL}${endpoint}`,

    {

      ...options,

      headers,

      cache: "no-store"

    }

  );

  const data = await response
    .json()
    .catch(() => null);

  if (!response.ok) {

    const error = new Error(

      data?.message ||
      "Could not connect to your passport."

    );

    error.status = response.status;

    throw error;

  }

  if (!data) {

    throw new Error(
      "Invalid passport response."
    );

  }

  return data;

}


// ==========================================
// RETRIEVE PERSONAL PASSPORT
// ==========================================

export async function getMyPassport(signal) {

  return await passportRequest(

    "/me",

    {

      method: "GET",

      signal

    }

  );

}


// ==========================================
// SAVE PERSONAL PHOTOGRAPH
// ==========================================

export async function savePassportPhoto(
  photo,
  signal
) {

  const data = await passportRequest(

    "/photo",

    {

      method: "PUT",

      body: JSON.stringify({
        photo
      }),

      signal

    }

  );

  return data.passport;

}


// ==========================================
// REMOVE PERSONAL PHOTOGRAPH
// ==========================================

export async function deletePassportPhoto(
  signal
) {

  const data = await passportRequest(

    "/photo",

    {

      method: "DELETE",

      signal

    }

  );

  return data.passport;

}
