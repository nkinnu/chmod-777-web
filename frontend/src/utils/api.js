const apiUrl = import.meta.env.VITE_API_URL || '/api/v1';

/**
 * Fetches data from the backend API.
 *
 * @param {string} endpoint - API endpoint.
 * @param {Object} options - Fetch options.
 * @returns API response data.
 */
async function fetchData(endpoint, options) {
  const response = await fetch(apiUrl + endpoint, options);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error.message);
  }

  return result.data;
}

export {fetchData};
