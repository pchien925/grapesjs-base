export const ICON_COMPONENT_TYPE = 'icon';

const DEFAULT_ICON = 'star';

export const ICON_LIBRARY = {
    home: { label: 'Trang chủ', paths: ['M5 12l-2 0l9 -9l9 9l-2 0', 'M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7', 'M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6'] },
    user: { label: 'Người dùng', paths: ['M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0', 'M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2'] },
    mail: { label: 'Email', paths: ['M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z', 'M3 7l9 6l9 -6'] },
    phone: { label: 'Điện thoại', paths: ['M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2'] },
    star: { label: 'Ngôi sao', paths: ['M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z'] },
    heart: { label: 'Trái tim', paths: ['M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572'] },
    check: { label: 'Dấu tích', paths: ['M5 12l5 5l10 -10'] },
    'arrow-right': { label: 'Mũi tên phải', paths: ['M5 12l14 0', 'M13 18l6 -6', 'M13 6l6 6'] },
    search: { label: 'Tìm kiếm', paths: ['M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0', 'M21 21l-6 -6'] },
    'menu-2': { label: 'Menu', paths: ['M4 6l16 0', 'M4 12l16 0', 'M4 18l16 0'] },
    settings: {
        label: 'Cài đặt',
        paths: [
            'M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z',
            'M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0',
        ],
    },
    calendar: { label: 'Lịch', paths: ['M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z', 'M16 3v4', 'M8 3v4', 'M4 11h16', 'M11 15h1', 'M12 15v3'] },
    'map-pin': { label: 'Vị trí', paths: ['M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0', 'M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z'] },
    'shopping-cart': { label: 'Giỏ hàng', paths: ['M6 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0', 'M17 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0', 'M17 17h-11v-14h-2', 'M6 5l14 1l-1 7h-13'] },
    'brand-facebook': { label: 'Facebook', paths: ['M7 10v4h3v7h4v-7h3l1 -4h-4v-2a1 1 0 0 1 1 -1h3v-4h-3a5 5 0 0 0 -5 5v2h-3'] },
    'brand-instagram': { label: 'Instagram', paths: ['M4 4m0 4a4 4 0 0 1 4 -4h8a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-8a4 4 0 0 1 -4 -4z', 'M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0', 'M16.5 7.5l0 .01'] },
    'brand-x': { label: 'X (Twitter)', paths: ['M4 4l11.733 16h4.267l-11.733 -16z', 'M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772'] },
    'brand-youtube': { label: 'YouTube', paths: ['M2 8a4 4 0 0 1 4 -4h12a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-12a4 4 0 0 1 -4 -4v-8z', 'M10 9l5 3l-5 3z'] },
    'brand-linkedin': { label: 'LinkedIn', paths: ['M4 4m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z', 'M8 11l0 5', 'M8 8l0 .01', 'M12 16l0 -5', 'M16 16v-3a2 2 0 0 0 -4 0'] },
    clock: { label: 'Đồng hồ', paths: ['M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0', 'M12 7v5l3 3'] },
    download: { label: 'Tải xuống', paths: ['M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2', 'M7 11l5 5l5 -5', 'M12 4l0 12'] },
    upload: { label: 'Tải lên', paths: ['M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2', 'M7 9l5 -5l5 5', 'M12 4l0 12'] },
    'external-link': { label: 'Liên kết ngoài', paths: ['M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6', 'M11 13l9 -9', 'M15 4h5v5'] },
    'chevron-down': { label: 'Mũi tên xuống', paths: ['M6 9l6 6l6 -6'] },
    plus: { label: 'Dấu cộng', paths: ['M12 5l0 14', 'M5 12l14 0'] },
    minus: { label: 'Dấu trừ', paths: ['M5 12l14 0'] },
    'info-circle': { label: 'Thông tin', paths: ['M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0', 'M12 9h.01', 'M11 12h1v4h1'] },
    'alert-circle': { label: 'Cảnh báo', paths: ['M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0', 'M12 8v4', 'M12 16h.01'] },
};

const buildIconChildren = (iconId) => {
    const icon = ICON_LIBRARY[iconId] || ICON_LIBRARY[DEFAULT_ICON];
    return icon.paths.map((d) => ({ tagName: 'path', attributes: { d } }));
};

// Whitelist-based sanitizer: pasted SVG markup is untrusted user input that ends up
// stored in projectData and re-rendered on the published page (outside the editor's
// iframe sandbox), so tags/attributes not on these lists (script, foreignObject, event
// handlers like onload, style, href/xlink:href) are stripped rather than passed through.
const SAFE_SVG_TAGS = new Set([
    'svg', 'g', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse',
    'defs', 'clippath', 'lineargradient', 'radialgradient', 'stop', 'text', 'tspan', 'mask', 'symbol',
]);

const SAFE_SVG_ATTRS = new Set([
    'id', 'viewbox', 'width', 'height', 'xmlns',
    'fill', 'fill-rule', 'fill-opacity',
    'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-opacity',
    'opacity', 'transform',
    'd', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'points',
    'gradienttransform', 'gradientunits', 'offset', 'stop-color', 'stop-opacity', 'clip-rule',
]);

const sanitizeSvgAttributes = (el) => {
    Array.from(el.attributes).forEach((attr) => {
        if (!SAFE_SVG_ATTRS.has(attr.name.toLowerCase())) {
            el.removeAttribute(attr.name);
        }
    });
};

const sanitizeSvgTree = (node) => {
    Array.from(node.children).forEach((child) => {
        if (!SAFE_SVG_TAGS.has(child.tagName.toLowerCase())) {
            child.remove();
            return;
        }
        sanitizeSvgAttributes(child);
        sanitizeSvgTree(child);
    });
}; 

const applyCustomSvg = (component, svgMarkup) => {
    const trimmed = (svgMarkup || '').trim();
    if (!trimmed) return false;

    const doc = new DOMParser().parseFromString(trimmed, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl || doc.querySelector('parsererror')) return false;

    sanitizeSvgAttributes(svgEl);
    sanitizeSvgTree(svgEl);

    const attributes = { 'data-gjs-type': ICON_COMPONENT_TYPE, 'data-icon': 'custom' };
    Array.from(svgEl.attributes).forEach((attr) => {
        attributes[attr.name] = attr.value;
    });
    if (!attributes.xmlns) attributes.xmlns = 'http://www.w3.org/2000/svg';
    if (!attributes.viewBox) attributes.viewBox = '0 0 24 24';
    if (!attributes.fill && !attributes.stroke) attributes.fill = 'currentColor';

    component.setAttributes(attributes);
    component.components(svgEl.innerHTML);
    return true;
};

const openPasteSvgModal = (editor) => {
    const component = editor.getSelected();
    if (!component) return;

    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '10px';

    const hint = document.createElement('div');
    hint.textContent = 'Dán mã SVG (thẻ <svg>...</svg>) của bạn vào ô bên dưới rồi bấm Áp dụng.';

    const textarea = document.createElement('textarea');
    textarea.rows = 10;
    textarea.style.width = '100%';
    textarea.style.boxSizing = 'border-box';
    textarea.style.fontFamily = 'monospace';
    textarea.placeholder = '<svg viewBox="0 0 24 24">...</svg>';

    const errorEl = document.createElement('div');
    errorEl.style.color = '#ff4d4f';
    errorEl.style.display = 'none';
    errorEl.textContent = 'Mã SVG không hợp lệ, vui lòng kiểm tra lại.';

    const applyBtn = document.createElement('button');
    applyBtn.type = 'button';
    applyBtn.textContent = 'Áp dụng';
    applyBtn.className = 'gjs-btn-prim';
    applyBtn.style.alignSelf = 'flex-end';
    applyBtn.addEventListener('click', () => {
        if (applyCustomSvg(component, textarea.value)) {
            editor.Modal.close();
        } else {
            errorEl.style.display = 'block';
        }
    });

    container.append(hint, textarea, errorEl, applyBtn);

    editor.Modal.open({
        title: 'Dán mã SVG tuỳ chỉnh',
        content: container,
    });
};

export const registerIconComponent = (editor) => {
    editor.DomComponents.addType(ICON_COMPONENT_TYPE, {
        isComponent: (el) => el.tagName === 'svg' && el.getAttribute?.('data-gjs-type') === ICON_COMPONENT_TYPE,
        model: {
            defaults: {
                tagName: 'svg',
                name: 'Biểu tượng',
                draggable: true,
                droppable: false,
                copyable: true,
                attributes: {
                    'data-gjs-type': ICON_COMPONENT_TYPE,
                    xmlns: 'http://www.w3.org/2000/svg',
                    viewBox: '0 0 24 24',
                    fill: 'none',
                    stroke: 'currentColor',
                    'stroke-width': 2,
                    'stroke-linecap': 'round',
                    'stroke-linejoin': 'round',
                    'data-icon': DEFAULT_ICON,
                },
                style: {
                    display: 'inline-block',
                    width: '32px',
                    height: '32px',
                    color: '#1677ff',
                },
                traits: [
                    {
                        type: 'select',
                        name: 'data-icon',
                        label: 'Biểu tượng',
                        options: [
                            ...Object.entries(ICON_LIBRARY).map(([id, { label }]) => ({ id, name: label })),
                            { id: 'custom', name: 'Tuỳ chỉnh (SVG đã dán)' },
                        ],
                    },
                    {
                        type: 'button',
                        text: 'Dán mã SVG tuỳ chỉnh',
                        full: true,
                        command: (editor) => openPasteSvgModal(editor),
                    },
                ],
                components: buildIconChildren(DEFAULT_ICON),
            },
            init() {
                this.on('change:attributes:data-icon', this.handleIconChange);
            },
            handleIconChange() {
                const iconId = this.getAttributes()['data-icon'];
                if (!ICON_LIBRARY[iconId]) return;
                this.components(buildIconChildren(iconId));
            },
        },
    });
};
