export class BaseApiService {
  /**
   * Generic fetch wrapper with error handling
   * @param {string} url - The complete URL to fetch
   * @param {object} options - Fetch options (method, headers, etc.)
   * @returns {Promise<any>}
   */
  async request(url, options = {}) {
    try {
      const response = await fetch(url, options);
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`[BaseApiService] Request failed for ${url}:`, error);
      throw error;
    }
  }
}
