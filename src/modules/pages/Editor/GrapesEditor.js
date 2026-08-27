import { AppConstants, UploadFileTypes } from '@constants';
import apiConfig from '@constants/apiConfig';
import useFetch from '@hooks/useFetch';
import { showErrorMessage } from '@services/notifyService';
import GjsEditor from '@grapesjs/react';
import grapesjs from 'grapesjs';
import 'grapesjs/dist/css/grapes.min.css';
import gjsPresetWebpage from 'grapesjs-preset-webpage';
import gjsPluginForms from 'grapesjs-plugin-forms';
import gjsPluginExport from 'grapesjs-plugin-export';
import gjsComponentCountdown from 'grapesjs-component-countdown';
import gjsNavbar from 'grapesjs-navbar';
import gjsTabs from 'grapesjs-tabs';
import gjsStyleBg from 'grapesjs-style-bg';
import gjsCustomCode from 'grapesjs-custom-code';
import gjsTooltip from 'grapesjs-tooltip';
import gjsParserPostcss from 'grapesjs-parser-postcss';
import React, { useRef } from 'react';
import { FORM_CATEGORY, WIDGET_CATEGORY, pageBuilderBaseStyles, pageBuilderBlocks } from './blocks';
import { registerIconComponent } from './icons';
import { registerSectionBlocks, SECTION_BLOCK_ID_PREFIX } from './sectionBlocks';
import { pageBuilderStyleSectors } from './styleManager';

const buildFileUrl = (filePath) => {
    if (!filePath) return '';
    return `${AppConstants.contentRootUrl}${filePath}`;
};

const GrapesEditor = ({ projectData, initialHtml, onEditor, onUpdate, onSave, style }) => {
    const editorRef = useRef(null);
    const { execute: executeUpload } = useFetch(apiConfig.file.upload, { immediate: false });
    const { execute: executeGetSections } = useFetch(apiConfig.section.getList, { immediate: false });

    const uploadFile = (ev) => {
        const files = Array.from(ev.dataTransfer ? ev.dataTransfer.files : ev.target.files || []);
        files.forEach((file) => {
            executeUpload({
                data: { type: UploadFileTypes.LOGO, file },
                onCompleted: (response) => {
                    if (response.result === true && editorRef.current) {
                        editorRef.current.AssetManager.add({
                            src: buildFileUrl(response.data.filePath),
                            name: file.name,
                        });
                    }
                },
                onError: () => {
                    showErrorMessage('Upload file thất bại');
                },
            });
        });
    };

    return (
        <GjsEditor
            grapesjs={grapesjs}
            style={style}
            options={{
                height: '100%',
                storageManager: false,
                projectData: projectData || undefined,
                blockManager: {
                    blocks: pageBuilderBlocks,
                },
                assetManager: {
                    uploadFile,
                },
                deviceManager: {
                    devices: [
                        { id: 'desktop', name: 'Desktop', width: '' },
                        { id: 'tablet', name: 'Tablet', width: '770px', widthMedia: '992px' },
                        { id: 'mobile', name: 'Mobile portrait', width: '320px', widthMedia: '480px' },
                    ],
                },
                // styleManager: {
                //     sectors: pageBuilderStyleSectors,
                // },
                plugins: [
                    registerIconComponent,
                    gjsPresetWebpage,
                    gjsPluginForms,
                    gjsPluginExport,
                    gjsComponentCountdown,
                    gjsNavbar,
                    gjsTabs,
                    gjsStyleBg,
                    gjsCustomCode,
                    gjsTooltip,
                    gjsParserPostcss,
                ],
                pluginsOpts: {
                    [gjsPresetWebpage]: {
                        blocks: [],
                        modalImportTitle: 'Nhập mã HTML',
                        modalImportButton: 'Nhập',
                        modalImportLabel: 'Dán mã HTML/CSS bên dưới rồi bấm Nhập để áp dụng vào trang.',
                        textCleanCanvas: 'Bạn có chắc muốn xoá toàn bộ nội dung trên canvas?',
                    },
                    [gjsPluginForms]: {
                        category: FORM_CATEGORY,
                        blocks: ['form', 'input', 'textarea', 'select', 'checkbox', 'radio', 'button', 'label'],
                    },
                    [gjsPluginExport]: {
                        btnLabel: 'Xuất file ZIP',
                    },
                    [gjsNavbar]: {
                        label: 'Thanh điều hướng',
                        block: { category: WIDGET_CATEGORY, label: 'Thanh điều hướng' },
                    },
                    [gjsComponentCountdown]: {
                        label: 'Đếm ngược',
                        block: { category: WIDGET_CATEGORY, label: 'Đếm ngược' },
                        endText: 'ĐÃ KẾT THÚC',
                        labelDays: 'ngày',
                        labelHours: 'giờ',
                        labelMinutes: 'phút',
                        labelSeconds: 'giây',
                    },
                    [gjsTabs]: {
                        tabsBlock: { category: WIDGET_CATEGORY, label: 'Tabs' },
                    },
                    [gjsCustomCode]: {
                        blockCustomCode: { category: WIDGET_CATEGORY, label: 'Mã tuỳ chỉnh' },
                        modalTitle: 'Nhập mã HTML/JS tuỳ chỉnh',
                        buttonLabel: 'Lưu',
                    },
                    [gjsTooltip]: {
                        labelTooltip: 'Tooltip',
                        blockTooltip: { category: WIDGET_CATEGORY, label: 'Tooltip' },
                    },
                },
            }}
            onEditor={(editor) => {
                editorRef.current = editor;
                editor.Css.addRules(pageBuilderBaseStyles);
                if (initialHtml && !projectData) {
                    editor.setComponents(initialHtml);
                }
                editor.Keymaps.add('pb:save', 'ctrl+s, command+s', () => onSave?.(), {
                    prevent: true,
                    force: true,
                });
                // A freshly dropped section's CSS (from its own Style Manager rules) doesn't show
                // up until the canvas stylesheet is rebuilt — saving and reopening the page fixes
                // it (loadProjectData does a full rebuild), so do that same rebuild right away
                // whenever a section block is what was just dropped.
                editor.on('block:drag:stop', (component, block) => {
                    if (component && block?.id?.startsWith(SECTION_BLOCK_ID_PREFIX)) {
                        editor.loadProjectData(editor.getProjectData());
                    }
                });
                // Doesn't block initial render — sections "pop in" to the block panel once the
                // list resolves, same as everything else in Css/BlockManager here.
                executeGetSections({
                    params: { size: 1000 },
                    onCompleted: (res) => {
                        registerSectionBlocks(editor, res.data?.content || []);
                    },
                });
                onEditor?.(editor);
            }}
            onUpdate={(data, editor) => {
                onUpdate?.(data, editor);
            }}
        />
    );
};

export default GrapesEditor;
