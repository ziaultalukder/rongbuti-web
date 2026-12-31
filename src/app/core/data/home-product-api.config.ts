// Local development LAN endpoint provided by the backend owner.
// The Angular server must be able to reach this host.
export const HOME_PRODUCT_API = {
  baseUrl: 'http://192.168.63.9:8098',
  path: '/api/Product/GetProductForHomeWeb',
  // Actual thumbnail endpoint confirmed by the backend owner.
  thumbnailBaseUrl: 'http://192.168.63.9:8098/api/product/get-image/',
  timeoutMs: 10000
} as const;
