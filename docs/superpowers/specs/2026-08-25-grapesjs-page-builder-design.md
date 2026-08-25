# Thiết kế: Tích hợp GrapesJS Page Builder vào CMS admin

- Ngày: 2026-08-25
- Trạng thái: Đã duyệt bởi user, chờ viết implementation plan

## 1. Bối cảnh

Repo `grapesjs-base` là admin CMS (React + antd + redux-saga + `@itz/react-cms-element`),
hiện chưa có bất kỳ tích hợp GrapesJS nào. `env/.dev` đã trỏ `REACT_APP_API` tới
`https://auto-ui-api.moviehub.io.vn/`, và API này (xem
`https://auto-ui-api.moviehub.io.vn/v3/api-docs/auto-ui-api`) ngoài các endpoint
account/group/permission/setting giống hệt pattern hiện có trong `apiConfig.js`, có thêm
nhóm `page-controller` dành cho page-builder:

| Endpoint | Method | Ghi chú |
|---|---|---|
| `/v1/page/get/{id}` | GET | Lấy 1 page để sửa. `data.projectData` là **JSON string** = output của `editor.getProjectData()` |
| `/v1/page/autosave` | PUT | Body `UpdatePageForm { id, projectData, version }`. Có optimistic-locking qua `version` |
| `/v1/page/publish` | POST | Body `PublishPageForm { id, config }` |
| `/v1/page/public/get/{slug}` | GET | Lấy page đã publish theo slug — **không dùng trong scope này** |
| `/v1/file/upload` | POST multipart | `{ type, file }` → `{ filePath }`, dùng chung cho Asset Manager |

Response bọc chung dạng `ApiMessageDto*`: `{ result, code, data, message }` — giống hệt
pattern `sendRequest`/`useFetch` đang dùng trong repo.

**Giới hạn đã biết**: API không có endpoint list/create/delete cho page. Theo quyết định
của user, scope lần này **chỉ build màn Editor** nhận `id` qua URL, không làm danh sách
page, không làm renderer công khai cho trang đã publish.

## 2. Mục tiêu / Ngoài phạm vi

**Mục tiêu:**
- Trang `/page-builder/:id` cho phép: load page theo id, chỉnh sửa bằng GrapesJS,
  autosave + lưu thủ công, publish.
- Asset Manager của GrapesJS upload ảnh qua API `file/upload` sẵn có.
- Bộ block cơ bản tự định nghĩa (không dùng preset có sẵn).

**Ngoài phạm vi (rõ ràng loại trừ):**
- Danh sách / tạo mới / xoá page (API chưa hỗ trợ).
- Renderer công khai cho trang đã publish (`/v1/page/public/get/{slug}`).
- Mục menu điều hướng tới page-builder (vì không có danh sách để liên kết tới).
- Test e2e tự động cho canvas GrapesJS.

## 3. Kiến trúc

Dùng `grapesjs` (core, KHÔNG dùng `grapesjs-preset-webpage`) +
`@grapesjs/react` (wrapper React chính thức, xử lý mount/unmount an toàn với
React StrictMode, không phải bản Studio trả phí).

### Cấu trúc module mới

```
src/modules/pageBuilder/
  routes.js               # route /page-builder/:id
  index.js                # PageBuilderPage: fetch, quản lý version, autosave/publish, toolbar
  Editor/
    GrapesEditor.js        # wrap @grapesjs/react, cấu hình StyleManager/LayerManager (core panels)
    blocks.js               # block tự viết: Section, Row 1/2/3 cột, Heading, Text, Image, Button, Divider, Video, Spacer
    assetManager.js          # custom upload handler gọi apiConfig.file.upload
  PageBuilder.module.scss
```

### `apiConfig.js` — thêm nhóm `page`

```js
page: {
  getById: { baseURL: `${apiUrl}v1/page/get/:id`, method: 'GET', headers: baseHeader },
  autosave: { baseURL: `${apiUrl}v1/page/autosave`, method: 'PUT', headers: baseHeader },
  publish: { baseURL: `${apiUrl}v1/page/publish`, method: 'POST', headers: baseHeader },
}
```

### Route (`src/modules/pageBuilder/routes.js`)

```js
export default {
  pageBuilderPage: {
    path: '/page-builder/:id',
    title: 'Page builder',
    auth: true,
    component: PageBuilderPage,
  },
};
```

API không khai báo `permissionCode` cho `page-controller` → không gate theo quyền,
chỉ yêu cầu đăng nhập (`auth: true`), giống các route không có `permissions` khác trong
repo. Đăng ký thêm vào `src/routes/index.js` (`...pageBuilderRoutes`).

## 4. Luồng dữ liệu

1. **Load**: `useFetch(apiConfig.page.getById, { pathParams: { id } })` (immediate) →
   nhận `PageDto` → `JSON.parse(data.projectData)` → truyền vào editor qua prop
   `onEditor` / `editor.loadProjectData(...)`. Lưu `version` vào state cục bộ.
2. **Autosave**: lắng nghe event `update` của editor (debounce ~2s sau lần sửa cuối) →
   gọi `apiConfig.page.autosave` với `{ id: Number(id), projectData: editor.getProjectData(), version }`.
   Thành công → cập nhật `version` từ response, hiện trạng thái "Đã lưu lúc HH:mm".
   Có thêm nút "Lưu" gọi cùng hàm ngay lập tức (không đợi debounce).
3. **Publish**: nút "Publish" → modal xác nhận → `apiConfig.page.publish` với
   `{ id: Number(id), config: {} }` → thông báo kết quả.
4. **Asset Manager**: custom `uploadFile` handler gọi `apiConfig.file.upload`
   (multipart, `type` = hằng số mới `UploadFileTypes.PAGE`) → URL ảnh dựng từ
   `filePath` trả về: `` `${apiUrl}v1/file/download/${filePath}` ``.

## 5. Bộ block mặc định (tự định nghĩa, không preset)

Section/Container, Row 2 cột, Row 3 cột, Heading, Text, Image, Button, Divider,
Video, Spacer. Mỗi block map vào component type core của GrapesJS (`text`, `image`,
`link`, `video`) hoặc HTML/CSS tối giản tự viết cho section/columns.

## 6. Xử lý lỗi

- Load lỗi (id sai/400, `result:false`) → hiện thông báo "Không tìm thấy trang", có
  link quay lại, không render editor.
- Autosave lỗi → toast cảnh báo, KHÔNG chặn thao tác, KHÔNG mất state trong editor.
  API không tài liệu hoá mã lỗi version-conflict riêng, nên chỉ hiện `message` trả về
  kèm nút "Tải lại bản mới nhất" để user tự quyết — không tự động ghi đè/discard.
- Publish lỗi → hiện danh sách lỗi từ `ApiMessageDtoListErrorForm.data` (mảng
  `{ field, message }`).

## 7. Testing

Không có API list/create page nên không dựng được test tự động full-flow từ đầu.
Test thủ công: `npm start`, truy cập `/page-builder/:id` với 1 id thật do user cung
cấp, kiểm tra qua Network tab: load đúng `projectData`, autosave gửi đúng
`version`, publish trả về thành công. Không viết Playwright e2e cho canvas
GrapesJS (iframe) trong scope này.

## 8. Việc để sau (không làm trong lần triển khai này)

- Danh sách/tạo/xoá page khi API bổ sung endpoint tương ứng.
- Trang renderer công khai theo `slug`.
- Mục menu điều hướng vào page-builder.
