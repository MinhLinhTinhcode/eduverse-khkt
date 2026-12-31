/* Cloudflare Pages Functions: mọi đường dẫn /api/* đi qua đây. Mã xử lí nằm ở server/. */
import { xuLi } from '../../server/duong-goi.js';
export const onRequest = (context) => xuLi(context);
