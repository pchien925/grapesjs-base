import GjsEditor from '@grapesjs/react';
import grapesjs from 'grapesjs';

import 'grapesjs/dist/css/grapes.min.css';

import gjsPluginForms from 'grapesjs-plugin-forms';
import gjsComponentCountdown from 'grapesjs-component-countdown';
import gjsNavbar from 'grapesjs-navbar';
import gjsTabs from 'grapesjs-tabs';
import gjsStyleBg from 'grapesjs-style-bg';
import gjsCustomCode from 'grapesjs-custom-code';
import gjsTooltip from 'grapesjs-tooltip';
import gjsParserPostcss from 'grapesjs-parser-postcss';

import React, { useRef } from 'react';

import { FORM_CATEGORY, WIDGET_CATEGORY, pageBuilderBaseStyles, pageBuilderBaseStylesUrl } from './blocks';
import { registerIconComponent } from './icons';
import styles from './PageCanvasEditor.module.scss';
import useAssetUpload from '../../../hooks/useAssetUpload';

export const PAGE_DEVICES = [
    { id: 'desktop', name: 'Desktop', width: '' },
    { id: 'tablet', name: 'Tablet', width: '770px', widthMedia: '992px' },
    { id: 'mobile', name: 'Mobile portrait', width: '320px', widthMedia: '480px' },
];

// Editor-only chrome: hides the canvas iframe's scrollbar while leaving mouse/
// trackpad scrolling intact. Loaded via `canvas.styles` (rendered inside the
// iframe for preview only) rather than `editor.Css.addRules`, so it never gets
// written into the saved project CSS or the published page.
const CANVAS_CHROME_STYLES = `
html, body {
    scrollbar-width: none;
    -ms-overflow-style: none;
}
html::-webkit-scrollbar, body::-webkit-scrollbar {
    display: none;
}
`;
const canvasChromeStylesUrl = `data:text/css;charset=utf-8,${encodeURIComponent(CANVAS_CHROME_STYLES)}`;

// Bare-bones GrapesJS instance for the page builder: no Block/Layer/Style/Trait
// Manager UI (`panels: { defaults: [] }` strips GrapesJS's own top toolbar and
// side panels) - selection, reordering and deletion all happen through
// SectionOutline, and content editing through SectionEditPanel instead. The
// content-registering plugins (forms/navbar/countdown/tabs/tooltip/custom-code/
// style-bg/parser-postcss) stay so sections authored in the full SectionBuilderEditor
// keep rendering and parsing correctly here.
const PageCanvasEditor = ({ projectData, initialHtml, onEditor, onUpdate, onSave, style }) => {
    const editorRef = useRef(null);
    const uploadFile = useAssetUpload(editorRef);

    return (
        <GjsEditor
            grapesjs={grapesjs}
            className={styles.canvas}
            style={style}
            options={{
                height: '100%',
                storageManager: false,
                projectData: projectData || undefined,
                panels: { defaults: [] },
                canvas: {
                    styles: [pageBuilderBaseStylesUrl, canvasChromeStylesUrl],
                },
                assetManager: {
                    uploadFile,
                },
                deviceManager: {
                    devices: PAGE_DEVICES,
                },
                plugins: [
                    registerIconComponent,
                    gjsPluginForms,
                    gjsComponentCountdown,
                    gjsNavbar,
                    gjsTabs,
                    gjsStyleBg,
                    gjsCustomCode,
                    gjsTooltip,
                    gjsParserPostcss,
                ],
                pluginsOpts: {
                    [gjsPluginForms]: {
                        category: FORM_CATEGORY,
                        blocks: [],
                    },
                    [gjsNavbar]: {
                        label: 'Thanh điều hướng',
                        block: {
                            category: WIDGET_CATEGORY,
                            label: 'Thanh điều hướng',
                        },
                    },
                    [gjsComponentCountdown]: {
                        label: 'Đếm ngược',
                        block: {
                            category: WIDGET_CATEGORY,
                            label: 'Đếm ngược',
                        },
                        endText: 'ĐÃ KẾT THÚC',
                        labelDays: 'ngày',
                        labelHours: 'giờ',
                        labelMinutes: 'phút',
                        labelSeconds: 'giây',
                    },
                    [gjsTabs]: {
                        tabsBlock: {
                            category: WIDGET_CATEGORY,
                            label: 'Tabs',
                        },
                    },
                    [gjsCustomCode]: {
                        blockCustomCode: {
                            category: WIDGET_CATEGORY,
                            label: 'Mã tuỳ chỉnh',
                        },
                        modalTitle: 'Nhập mã HTML/JS tuỳ chỉnh',
                        buttonLabel: 'Lưu',
                    },
                    [gjsTooltip]: {
                        labelTooltip: 'Tooltip',
                        blockTooltip: {
                            category: WIDGET_CATEGORY,
                            label: 'Tooltip',
                        },
                    },
                },
            }}
            onEditor={(editor) => {
                editorRef.current = editor;

                if (pageBuilderBaseStyles) {
                    editor.Css.addRules(pageBuilderBaseStyles);
                }

                if (initialHtml && !projectData) {
                    editor.setComponents(initialHtml);
                }

                editor.Keymaps.add(
                    'pb:save',
                    'ctrl+s, command+s',
                    () => {
                        onSave?.();
                    },
                    {
                        prevent: true,
                        force: true,
                    },
                );

                onEditor?.(editor);
            }}
            onUpdate={(data, editor) => {
                onUpdate?.(data, editor);
            }}
        />
    );
};

export default PageCanvasEditor;
