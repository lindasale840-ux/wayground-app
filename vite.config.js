import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5175, // Bạn có thể thay số 3000 thành bất kỳ cổng nào bạn thích (VD: 8080, 4000,...)
    strictPort: true // (Tùy chọn) Nếu true, khi cổng 3000 bận nó sẽ báo lỗi thay vì tự đổi cổng khác
  }
})