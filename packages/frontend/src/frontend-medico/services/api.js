const API_BASE_URL = "http://localhost:8000/v1";

export async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
        "Content-Type": "application/json",
        ...options.headers,
        },
        ...options,
    });

    if (!response.ok) {
        throw new Error("Error en la comunicación con el servidor");
    }

    return response.json();
}