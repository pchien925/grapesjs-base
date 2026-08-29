import buildMediaUrl from '@components/ImagePickerModal/buildMediaUrl';
import { MEDIA_KIND_ICON } from '@constants';
import apiConfig from '@constants/apiConfig';
import { sendRequest } from '@services/api';

export const ICON_COMPONENT_TYPE = 'icon';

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

// GrapesJS only renders an element in the SVG namespace when its resolved
// component *type* uses the NS-aware view (its built-in 'svg-in' type, same
// as 'svg' itself) - plain HTML-string parsing only assigns that type to
// nodes it discovers while parsing a *root* <svg>...</svg> string, so handing
// `.components()` an inner-markup string (no wrapping <svg>) makes every
// child resolve to the plain-HTML default type instead: real DOM nodes get
// created, but as HTMLUnknownElement, invisible on canvas. Building explicit
// `{ type: 'svg-in', ... }` definitions bypasses that detection entirely and
// forces the correct type/view on every node directly.
const svgNodeToDef = (el) => {
    const attributes = {};
    Array.from(el.attributes).forEach((attr) => {
        attributes[attr.name] = attr.value;
    });
    return {
        type: 'svg-in',
        tagName: el.tagName.toLowerCase(),
        attributes,
        components: Array.from(el.children).map(svgNodeToDef),
    };
};

export const applyCustomSvg = (component, svgMarkup) => {
    const trimmed = (svgMarkup || '').trim();
    if (!trimmed) return false;

    const doc = new DOMParser().parseFromString(trimmed, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl || doc.querySelector('parsererror')) return false;

    sanitizeSvgAttributes(svgEl);
    sanitizeSvgTree(svgEl);

    const attributes = { 'data-gjs-type': ICON_COMPONENT_TYPE };
    Array.from(svgEl.attributes).forEach((attr) => {
        attributes[attr.name] = attr.value;
    });
    if (!attributes.xmlns) attributes.xmlns = 'http://www.w3.org/2000/svg';
    if (!attributes.viewBox) attributes.viewBox = '0 0 24 24';
    if (!attributes.fill && !attributes.stroke) attributes.fill = 'currentColor';

    component.setAttributes(attributes);
    component.components(Array.from(svgEl.children).map(svgNodeToDef));
    return true;
};

const fetchIconLibraryItems = async () => {
    const { data } = await sendRequest(apiConfig.mediaLibrary.getList, {
        params: { page: 0, size: 100, kind: MEDIA_KIND_ICON },
    });
    return data?.data?.content || [];
};

const openIconLibraryModal = (editor) => {
    const component = editor.getSelected();
    if (!component) return;

    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '10px';

    const hint = document.createElement('div');
    hint.textContent = 'Chọn một biểu tượng SVG đã tải lên trong thư viện Media.';

    const statusEl = document.createElement('div');
    statusEl.textContent = 'Đang tải...';

    const grid = document.createElement('div');
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(6, 1fr)';
    grid.style.gap = '8px';
    grid.style.maxHeight = '360px';
    grid.style.overflowY = 'auto';

    container.append(hint, statusEl, grid);

    editor.Modal.open({
        title: 'Chọn biểu tượng từ thư viện',
        content: container,
    });

    const selectIcon = async (url, cell) => {
        cell.disabled = true;
        try {
            const res = await fetch(url);
            const svgText = await res.text();
            if (applyCustomSvg(component, svgText)) {
                editor.Modal.close();
            } else {
                statusEl.textContent = 'File này không phải mã SVG hợp lệ.';
                statusEl.style.display = 'block';
            }
        } catch {
            statusEl.textContent = 'Không thể tải nội dung biểu tượng này.';
            statusEl.style.display = 'block';
        } finally {
            cell.disabled = false;
        }
    };

    fetchIconLibraryItems()
        .then((items) => {
            statusEl.remove();
            if (!items.length) {
                const emptyEl = document.createElement('div');
                emptyEl.textContent = 'Chưa có biểu tượng nào trong thư viện Media.';
                grid.append(emptyEl);
                return;
            }
            items.forEach((item) => {
                const url = buildMediaUrl(item.url);
                const cell = document.createElement('button');
                cell.type = 'button';
                cell.title = item.url?.split('/').pop() || '';
                cell.style.border = '1px solid #d9d9d9';
                cell.style.borderRadius = '6px';
                cell.style.padding = '6px';
                cell.style.cursor = 'pointer';
                cell.style.background = '#fff';

                const img = document.createElement('img');
                img.src = url;
                img.style.width = '100%';
                img.style.height = '32px';
                img.style.objectFit = 'contain';
                cell.append(img);

                cell.addEventListener('click', () => selectIcon(url, cell));
                grid.append(cell);
            });
        })
        .catch(() => {
            statusEl.textContent = 'Không thể tải danh sách biểu tượng.';
        });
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
        // Inherits the built-in 'svg' type's view, which creates its DOM
        // element via createElementNS - without this, the root <svg> itself
        // renders as an inert HTMLUnknownElement instead of an actual SVG.
        extend: 'svg',
        extendView: 'svg',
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
                },
                style: {
                    display: 'inline-block',
                    width: '32px',
                    height: '32px',
                    color: '#1677ff',
                },
                traits: [
                    {
                        type: 'button',
                        text: 'Chọn từ thư viện Media',
                        full: true,
                        command: (editor) => openIconLibraryModal(editor),
                    },
                    {
                        type: 'button',
                        text: 'Dán mã SVG tuỳ chỉnh',
                        full: true,
                        command: (editor) => openPasteSvgModal(editor),
                    },
                ],
                components: [],
            },
        },
    });
};
