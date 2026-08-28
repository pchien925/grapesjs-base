import { ICON_COMPONENT_TYPE } from './icons';

export const LAYOUT_CATEGORY = 'Bố cục';
export const CONTENT_CATEGORY = 'Nội dung';
export const MEDIA_CATEGORY = 'Media';
export const MARKETING_CATEGORY = 'Marketing';
export const FORM_CATEGORY = 'Biểu mẫu';
export const WIDGET_CATEGORY = 'Thành phần nâng cao';

// Only structural/layout classes (pb-section, pb-container, pb-row, pb-col, pb-grid,
// pb-media) are shared CSS classes here. Content elements (heading, text, button, image...)
// intentionally use inline styles instead of classes: GrapesJS's Style Manager targets
// shared classes by default (selectorManager.componentFirst is false), so giving every
// heading/button the same class would make editing one of them restyle every other
// instance sharing that class across the page. Inline styles keep each dropped block
// independently editable, which is what non-technical users expect from this builder.
export const pageBuilderBaseStyles = `
* {
    box-sizing: border-box;
}

.pb-section {
    width: 100%;
    padding: 48px 24px;
}

.pb-container {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    min-height: 60px;
}

.pb-row {
    display: flex;
    gap: 24px;
    width: 100%;
}

.pb-col {
    flex: 1;
    min-width: 0;
    min-height: 80px;
}

.pb-grid {
    display: grid;
    gap: 24px;
}

.pb-grid-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
}

.pb-grid-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
}

.pb-grid-4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
}

.pb-grid-item {
    min-width: 0;
    min-height: 80px;
}

.pb-media {
    display: flex;
    align-items: center;
    gap: 40px;
}

.pb-media > * {
    flex: 1;
    min-width: 0;
}

@media (max-width: 992px) {
    .pb-grid-4 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .pb-media {
        gap: 24px;
    }
}

@media (max-width: 768px) {
    .pb-grid-3,
    .pb-grid-4 {
        grid-template-columns: 1fr;
    }

    .pb-media {
        flex-direction: column;
    }
}

@media (max-width: 480px) {
    .pb-row {
        flex-direction: column;
    }

    .pb-section {
        padding: 32px 16px;
    }

    .pb-grid-2 {
        grid-template-columns: 1fr;
    }
}
`;

// Precomputed once so the array reference passed to GjsEditor's `canvas.styles`
// stays stable across renders (a new array/string each render can make
// @grapesjs/react think options changed and re-init the editor).
export const pageBuilderBaseStylesUrl = `data:text/css;charset=utf-8,${encodeURIComponent(
    pageBuilderBaseStyles,
)}`;

const ROW_COLUMN_COUNTS = [2, 3, 4];

const createRowBlock = (count) => ({
    id: `row-${count}`,
    label: `${count} cột`,
    category: LAYOUT_CATEGORY,
    content: `<div class="pb-row" style="padding:16px 0;">
        ${Array.from({ length: count }, () => '<div class="pb-col"></div>').join('\n        ')}
    </div>`,
});

const createGridBlock = (count) => ({
    id: `grid-${count}`,
    label: `Grid ${count} cột`,
    category: LAYOUT_CATEGORY,
    content: `<div class="pb-grid pb-grid-${count}">
        ${Array.from({ length: count }, () => '<div class="pb-grid-item"></div>').join('\n        ')}
    </div>`,
});

const HEADING_STYLE = 'margin:0 0 8px;font-size:32px;font-weight:600;';
const TEXT_STYLE = 'margin:0 0 8px;line-height:1.6;';
const BUTTON_STYLE = 'display:inline-block;padding:10px 24px;background:#1677ff;color:#fff;border-radius:6px;text-decoration:none;';
const IMAGE_STYLE = 'max-width:100%;height:auto;display:block;';
const TABLE_CELL_STYLE = 'border:1px solid #e5e5e5;padding:8px;';

export const pageBuilderBlocks = [
    // =========================================
    // LAYOUT
    // =========================================
    {
        id: 'section',
        label: 'Section',
        category: LAYOUT_CATEGORY,
        content: `<section class="pb-section" data-gjs-name="Section">
            <div class="pb-container"></div>
        </section>`,
    },
    {
        id: 'container',
        label: 'Khối chứa',
        category: LAYOUT_CATEGORY,
        content: `<div class="pb-container" style="padding:16px;"></div>`,
    },
    ...ROW_COLUMN_COUNTS.map(createRowBlock),
    ...ROW_COLUMN_COUNTS.map(createGridBlock),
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

    // =========================================
    // CONTENT
    // =========================================
    {
        id: 'heading',
        label: 'Tiêu đề',
        category: CONTENT_CATEGORY,
        content: `<h2 style="${HEADING_STYLE}">Tiêu đề</h2>`,
    },
    {
        id: 'text',
        label: 'Văn bản',
        category: CONTENT_CATEGORY,
        content: `<p style="${TEXT_STYLE}">Nhập nội dung văn bản tại đây.</p>`,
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
        content: `<img src="https://placehold.co/600x300?text=Image" style="${IMAGE_STYLE}" />`,
    },
    {
        id: 'button',
        label: 'Nút bấm',
        category: CONTENT_CATEGORY,
        content: `<a href="#" style="${BUTTON_STYLE}">Xem thêm</a>`,
    },
    {
        id: 'icon',
        label: 'Biểu tượng',
        category: CONTENT_CATEGORY,
        content: { type: ICON_COMPONENT_TYPE },
    },
    {
        id: 'table',
        label: 'Bảng',
        category: CONTENT_CATEGORY,
        content: `<table style="width:100%;border-collapse:collapse;">
            <thead>
                <tr>
                    <th style="${TABLE_CELL_STYLE}text-align:left;">Cột 1</th>
                    <th style="${TABLE_CELL_STYLE}text-align:left;">Cột 2</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td style="${TABLE_CELL_STYLE}">Dữ liệu 1</td>
                    <td style="${TABLE_CELL_STYLE}">Dữ liệu 2</td>
                </tr>
                <tr>
                    <td style="${TABLE_CELL_STYLE}">Dữ liệu 3</td>
                    <td style="${TABLE_CELL_STYLE}">Dữ liệu 4</td>
                </tr>
            </tbody>
        </table>`,
    },

    // =========================================
    // MEDIA
    // =========================================
    {
        id: 'video',
        label: 'Video',
        category: MEDIA_CATEGORY,
        content: `<video src="" controls style="max-width:100%;display:block;"></video>`,
    },
    {
        id: 'iframe',
        label: 'Nhúng (iframe)',
        category: MEDIA_CATEGORY,
        content: `<iframe src="https://maps.google.com/maps?q=Hanoi&output=embed" style="width:100%;height:360px;border:0;display:block;" allowfullscreen loading="lazy"></iframe>`,
    },
    {
        id: 'image-text',
        label: 'Ảnh + Nội dung',
        category: MEDIA_CATEGORY,
        content: `<div class="pb-media">
            <div><img src="https://placehold.co/600x400?text=Image" style="${IMAGE_STYLE}" /></div>
            <div>
                <h2 style="${HEADING_STYLE}">Tiêu đề</h2>
                <p style="${TEXT_STYLE}">Nội dung mô tả ở đây.</p>
                <a href="#" style="${BUTTON_STYLE}">Xem thêm</a>
            </div>
        </div>`,
    },

    // =========================================
    // MARKETING
    // =========================================
    {
        id: 'hero',
        label: 'Hero',
        category: MARKETING_CATEGORY,
        content: `<section class="pb-section" data-gjs-name="Hero">
            <div class="pb-container">
                <div class="pb-media">
                    <div>
                        <h1 style="${HEADING_STYLE}font-size:40px;">Tiêu đề nổi bật</h1>
                        <p style="${TEXT_STYLE}">Mô tả sản phẩm hoặc dịch vụ của bạn tại đây.</p>
                        <a href="#" style="${BUTTON_STYLE}">Bắt đầu ngay</a>
                    </div>
                    <div><img src="https://placehold.co/600x400?text=Hero" style="${IMAGE_STYLE}" /></div>
                </div>
            </div>
        </section>`,
    },
    {
        id: 'feature-3',
        label: '3 tính năng',
        category: MARKETING_CATEGORY,
        content: `<section class="pb-section" data-gjs-name="3 tính năng">
            <div class="pb-container">
                <h2 style="${HEADING_STYLE}text-align:center;">Tính năng nổi bật</h2>
                <div class="pb-grid pb-grid-3">
                    <div class="pb-grid-item" style="text-align:center;">
                        <h3 style="margin:0 0 8px;font-size:20px;font-weight:600;">Tính năng 1</h3>
                        <p style="${TEXT_STYLE}">Mô tả tính năng.</p>
                    </div>
                    <div class="pb-grid-item" style="text-align:center;">
                        <h3 style="margin:0 0 8px;font-size:20px;font-weight:600;">Tính năng 2</h3>
                        <p style="${TEXT_STYLE}">Mô tả tính năng.</p>
                    </div>
                    <div class="pb-grid-item" style="text-align:center;">
                        <h3 style="margin:0 0 8px;font-size:20px;font-weight:600;">Tính năng 3</h3>
                        <p style="${TEXT_STYLE}">Mô tả tính năng.</p>
                    </div>
                </div>
            </div>
        </section>`,
    },
    {
        id: 'cta',
        label: 'CTA',
        category: MARKETING_CATEGORY,
        content: `<section class="pb-section" data-gjs-name="CTA" style="background:#f5f8ff;">
            <div class="pb-container" style="text-align:center;">
                <h2 style="${HEADING_STYLE}">Sẵn sàng bắt đầu?</h2>
                <p style="${TEXT_STYLE}">Hãy bắt đầu ngay hôm nay.</p>
                <a href="#" style="${BUTTON_STYLE}">Bắt đầu ngay</a>
            </div>
        </section>`,
    },
];
