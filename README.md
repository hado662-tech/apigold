# Gold Price Crawler API

Project crawler giá vàng từ các nguồn: Kim Tín, SJC, DOJI, BTMC.

## 1. Cài đặt và Chạy Local

### Cài đặt
```bash
npm install
```

### Chạy thử nghiệm
Để kiểm tra xem crawler có hoạt động không:
```bash
node scripts/test-local.js
```

### Chạy server local (Đơn giản nhất)
Bạn có thể chạy server giả lập ngay trên máy tính mà không cần cài Vercel CLI:

```bash
node server.js
```
Server sẽ chạy tại: `http://localhost:3000/api/gold-prices`
Link ví dụ HTML: `http://localhost:3000/usage_example.html`

### Chạy bằng Vercel CLI (Nâng cao)
Nếu bạn muốn môi trường giống hệt Cloud:
```bash
vercel dev
```

## 2. Deploy lên Vercel

1. **Push code lên GitHub**: Tạo repository mới và push toàn bộ code trong thư mục này lên.
2. **Tạo Project trên Vercel**:
   - Vào Dashboard Vercel -> "Add New..." -> "Project".
   - Chọn repository GitHub vừa tạo.
   - Bấm "Deploy".
3. **Lấy URL**:
   - Sau khi deploy xong, bạn sẽ có một domain (ví dụ: `gold-crawler-vercel.vercel.app`).
   - Link API của bạn sẽ là: `https://gold-crawler-vercel.vercel.app/api/gold-prices`.

## 3. Cách sử dụng (Gọi API từ Cloudflare Pages)

Trong dự án HTML/Frontend của bạn, sử dụng `fetch` để lấy dữ liệu:

```javascript
const API_URL = 'https://YOUR-VERCEL-PROJECT.vercel.app/api/gold-prices';

async function updatePrices() {
    try {
        const response = await fetch(API_URL);
        const json = await response.json();
        
        console.log("Cập nhật lúc:", json.timestamp);
        
        // Duyệt qua dữ liệu
        json.data.forEach(site => {
            console.log(`--- Nguồn: ${site.source} ---`);
            if (site.error) {
                console.error("Lỗi:", site.error);
            } else {
                console.table(site.data);
                // Code để hiển thị lên giao diện HTML...
            }
        });
        
    } catch (err) {
        console.error("Lỗi gọi API:", err);
    }
}

// Gọi hàm
updatePrices();
```

### Cấu trúc dữ liệu trả về

```json
{
  "timestamp": "2026-01-30T09:30:00.000Z",
  "data": [
    {
      "source": "Kim Tin",
      "data": [
        { "name": "Nhẫn Tròn", "buy": 16500, "sell": 17000 }
      ]
    },
    {
      "source": "SJC",
      "data": []
    },
    ...
  ]
}
```
