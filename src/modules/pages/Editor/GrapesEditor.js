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

import {
    FORM_CATEGORY,
    WIDGET_CATEGORY,
    pageBuilderBaseStyles,
    pageBuilderBaseStylesUrl,
    pageBuilderBlocks,
} from './blocks';

import { registerIconComponent } from './icons';

import { registerSectionBlocks } from './sectionBlocks';

const buildFileUrl = (filePath) => {
    if (!filePath) return '';
    return `${AppConstants.contentRootUrl}${filePath}`;
};

const GrapesEditor = ({
    projectData,
    initialHtml,
    onEditor,
    onUpdate,
    onSave,
    style,
}) => {
    const editorRef = useRef(null);

    const { execute: executeUpload } = useFetch(apiConfig.file.upload, {
        immediate: false,
    });

    const { execute: executeGetSections } = useFetch(apiConfig.section.getList, {
        immediate: false,
    });

    const uploadFile = (ev) => {
        const files = Array.from(
            ev.dataTransfer ? ev.dataTransfer.files : ev.target.files || [],
        );

        files.forEach((file) => {
            executeUpload({
                data: {
                    type: UploadFileTypes.LOGO,
                    file,
                },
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
                canvas: {
                    styles: [pageBuilderBaseStylesUrl],
                },
                blockManager: {
                    blocks: pageBuilderBlocks,
                },
                assetManager: {
                    uploadFile,
                },
                deviceManager: {
                    devices: [
                        {
                            id: 'desktop',
                            name: 'Desktop',
                            width: '',
                        },
                        {
                            id: 'tablet',
                            name: 'Tablet',
                            width: '770px',
                            widthMedia: '992px',
                        },
                        {
                            id: 'mobile',
                            name: 'Mobile portrait',
                            width: '320px',
                            widthMedia: '480px',
                        },
                    ],
                },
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
                        modalImportLabel:
                            'Dán mã HTML/CSS bên dưới rồi bấm Nhập để áp dụng vào trang.',
                        textCleanCanvas:
                            'Bạn có chắc muốn xoá toàn bộ nội dung trên canvas?',
                    },
                    [gjsPluginForms]: {
                        category: FORM_CATEGORY,
                        blocks: [
                            'form',
                            'input',
                            'textarea',
                            'select',
                            'checkbox',
                            'radio',
                            'button',
                            'label',
                        ],
                    },
                    [gjsPluginExport]: {
                        btnLabel: 'Xuất file ZIP',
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

                // Hover + drag resize handles for every block, including layout
                // wrappers (section/container/row/col/grid). Resizing a flex/grid
                // child writes an inline width/height that can look different across
                // desktop/tablet/mobile — that's an accepted trade-off here.
                editor.on('component:create', (component) => {
                    if (component.get('type') === 'wrapper') return;
                    component.set('resizable', true);
                });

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

                executeGetSections({
                    params: {
                        size: 1000,
                    },
                    onCompleted: (res) => {
                        const sections = res?.data?.content || [];
                        registerSectionBlocks(editor, sections);
                    },
                    onError: () => {
                        showErrorMessage('Không thể tải danh sách section');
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
