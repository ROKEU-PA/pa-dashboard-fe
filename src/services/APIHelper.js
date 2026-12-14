import { toast } from "react-toastify";

export async function apiRequest({
  url,
  method = "GET",
  options = {},
  isMultiType = false,
  token = null,
  isGateway = false,
}) {
  const auth = sessionStorage.getItem("auth");
  const accessToken = !token ? JSON.parse(auth)?.accessToken : token;

  if (!accessToken) return;

  const path = isGateway
    ? import.meta.env.REACT_APP_WA_BASE_URL + url
    : import.meta.env.REACT_APP_API_BASE_URL + url;
  const { body } = options;

  if (!path || typeof path !== "string") {
    toast.error("Invalid API URL");
    throw new Error("Invalid URL");
  }

  try {
    const gatewayHeaders = isGateway
      ? { "x-api-key": import.meta.env.REACT_APP_WA_API_KEY }
      : {};

    const headers = !isMultiType
      ? {
          "Content-Type": "application/json",
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
          ...gatewayHeaders,
        }
      : {
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
          ...gatewayHeaders,
        };

    const response = await fetch(path, {
      method,
      headers,
      ...(body && {
        body:
          options.body instanceof FormData
            ? options.body
            : JSON.stringify(options.body),
      }),
    });

    const isJSON = response.headers
      .get("content-type")
      ?.includes("application/json");

    const data = isJSON ? await response.json() : await response.text();

    if (!response.ok) {
      const errorMessage =
        typeof data === "string"
          ? data
          : data?.message || data?.error || "Request failed";
      toast.error(errorMessage);
      if (errorMessage === "Token is Expired") {
        sessionStorage.removeItem("auth");
        const navigate = (path) => {
          window.location.href = path;
        };
        navigate("/");
      }
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    console.error(`[API ERROR]: ${method} ${path}`, error.message);
    toast.error(error.message || "Something went wrong");
    throw error;
  }
}