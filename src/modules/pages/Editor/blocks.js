import { ICON_COMPONENT_TYPE } from './icons';

export const LAYOUT_CATEGORY = 'Bố cục';
export const CONTENT_CATEGORY = 'Nội dung';
export const FORM_CATEGORY = 'Biểu mẫu';
export const WIDGET_CATEGORY = 'Thành phần nâng cao';

// Row blocks (row-2/row-3/row-4) are flex containers with a fixed gap and no wrap, so on
// the mobile device (deviceManager mobile widthMedia is 480px) columns get squeezed side
// by side instead of stacking. Added via editor.Css.addRules so it's baked into the
// project's CSS and applies on the published page too, not just inside the canvas.
export const pageBuilderBaseStyles = `
@media (max-width: 480px) {
    .pb-row {
        flex-direction: column;
    }
}
`;

export const pageBuilderBlocks = [
    {
        id: 'section',
        label: 'Section',
        category: LAYOUT_CATEGORY,
        content: `<section class="pb-section" style="padding:48px 24px;">
            <div class="pb-container" style="max-width:1200px;margin:0 auto;min-height:60px;"></div>
        </section>`,
    },
    {
        id: 'container',
        label: 'Khối chứa',
        category: LAYOUT_CATEGORY,
        content: `<div class="pb-container" style="max-width:1200px;margin:0 auto;padding:16px;min-height:60px;"></div>`,
    },
    {
        id: 'row-2',
        label: '2 cột',
        category: LAYOUT_CATEGORY,
        content: `<div class="pb-row" style="display:flex;gap:24px;padding:16px 0;">
            <div class="pb-col" style="flex:1;min-height:80px;"></div>
            <div class="pb-col" style="flex:1;min-height:80px;"></div>
        </div>`,
    },
    {
        id: 'row-3',
        label: '3 cột',
        category: LAYOUT_CATEGORY,
        content: `<div class="pb-row" style="display:flex;gap:24px;padding:16px 0;">
            <div class="pb-col" style="flex:1;min-height:80px;"></div>
            <div class="pb-col" style="flex:1;min-height:80px;"></div>
            <div class="pb-col" style="flex:1;min-height:80px;"></div>
        </div>`,
    },
    {
        id: 'row-4',
        label: '4 cột',
        category: LAYOUT_CATEGORY,
        content: `<div class="pb-row" style="display:flex;gap:24px;padding:16px 0;">
            <div class="pb-col" style="flex:1;min-height:80px;"></div>
            <div class="pb-col" style="flex:1;min-height:80px;"></div>
            <div class="pb-col" style="flex:1;min-height:80px;"></div>
            <div class="pb-col" style="flex:1;min-height:80px;"></div>
        </div>`,
    },
    {
        id: 'divider',
        label: 'Đường kẻ',
        category: LAYOUT_CATEGORY,
        content: `<hr style="border:none;border-top:1px solid #e5e5e5;margin:24px 0;" />`,
    },
    {
        id: 'spacer',
        label: 'Khoảng trống',
        category: LAYOUT_CATEGORY,
        content: `<div style="height:48px;"></div>`,
    },
    {
        id: 'heading',
        label: 'Tiêu đề',
        category: CONTENT_CATEGORY,
        content: `<h2 style="margin:0 0 8px;font-size:32px;font-weight:600;">Tiêu đề</h2>`,
    },
    {
        id: 'text',
        label: 'Văn bản',
        category: CONTENT_CATEGORY,
        content: `<p style="margin:0 0 8px;line-height:1.6;">Nhập nội dung văn bản tại đây.</p>`,
    },
    {
        id: 'quote',
        label: 'Trích dẫn',
        category: CONTENT_CATEGORY,
        content: `<blockquote style="margin:0;padding:16px 24px;border-left:4px solid #1677ff;background:#f5f8ff;font-style:italic;">
            Nội dung trích dẫn tại đây.
        </blockquote>`,
    },
    {
        id: 'list',
        label: 'Danh sách',
        category: CONTENT_CATEGORY,
        content: `<ul style="margin:0 0 8px;padding-left:20px;line-height:1.8;">
            <li>Mục thứ nhất</li>
            <li>Mục thứ hai</li>
            <li>Mục thứ ba</li>
        </ul>`,
    },
    {
        id: 'image',
        label: 'Hình ảnh',
        category: CONTENT_CATEGORY,
        content: `<img src="https://placehold.co/600x300?text=Image" style="max-width:100%;height:auto;display:block;" />`,
    },
    {
        id: 'cta-button',
        label: 'Nút bấm',
        category: CONTENT_CATEGORY,
        content: `<a href="#" style="display:inline-block;padding:10px 24px;background:#1677ff;color:#fff;border-radius:6px;text-decoration:none;">Xem thêm</a>`,
    },
    {
        id: 'icon',
        label: 'Biểu tượng',
        category: CONTENT_CATEGORY,
        content: { type: ICON_COMPONENT_TYPE },
    },
    {
        id: 'video',
        label: 'Video',
        category: CONTENT_CATEGORY,
        content: `<video src="" controls style="max-width:100%;display:block;"></video>`,
    },
    {
        id: 'embed',
        label: 'Nhúng (iframe)',
        category: CONTENT_CATEGORY,
        content: `<iframe src="https://maps.google.com/maps?q=Hanoi&output=embed" style="width:100%;height:360px;border:0;display:block;" allowfullscreen loading="lazy"></iframe>`,
    },
    {
        id: 'table',
        label: 'Bảng',
        category: CONTENT_CATEGORY,
        content: `<table style="width:100%;border-collapse:collapse;">
            <thead>
                <tr>
                    <th style="border:1px solid #e5e5e5;padding:8px;text-align:left;">Cột 1</th>
                    <th style="border:1px solid #e5e5e5;padding:8px;text-align:left;">Cột 2</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td style="border:1px solid #e5e5e5;padding:8px;">Dữ liệu 1</td>
                    <td style="border:1px solid #e5e5e5;padding:8px;">Dữ liệu 2</td>
                </tr>
                <tr>
                    <td style="border:1px solid #e5e5e5;padding:8px;">Dữ liệu 3</td>
                    <td style="border:1px solid #e5e5e5;padding:8px;">Dữ liệu 4</td>
                </tr>
            </tbody>
        </table>`,
    },
];
