import {
    ArrowLeftOutlined,
    CloudUploadOutlined,
    DesktopOutlined,
    EyeOutlined,
    MobileOutlined,
    RedoOutlined,
    ReloadOutlined,
    SaveOutlined,
    SettingOutlined,
    TabletOutlined,
    UndoOutlined,
} from '@ant-design/icons';
import { BaseTooltip } from '@itz/react-cms-element';
import apiConfig from '@constants/apiConfig';
import useFetch from '@hooks/useFetch';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { showErrorMessage, showSuccessMessage } from '@services/notifyService';
import { Button, Empty, Modal, Radio, Space, Spin, Tag, Typography } from 'antd';
import debounce from 'lodash/debounce';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageCanvasEditor from './PageCanvasEditor';
import PageSettingsPanel from './PageSettingsPanel';
import SectionEditPanel from './SectionEditPanel';
import SectionOutline from './SectionOutline';
import TemplatePicker from './TemplatePicker';
import styles from './PageBuilderEditor.module.scss';

const { Text } = Typography;

const AUTOSAVE_DEBOUNCE_MS = 2000;

const PageBuilderEditor = ({ pageOptions }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const translate = useTranslate();

    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [pageName, setPageName] = useState('');
    const [projectData, setProjectData] = useState(undefined);
    const [publishedAt, setPublishedAt] = useState(null);
    const [saveStatus, setSaveStatus] = useState('idle');
    const [lastSavedAt, setLastSavedAt] = useState(null);
    const [showTemplatePicker, setShowTemplatePicker] = useState(false);
    const [initialHtml, setInitialHtml] = useState(null);
    const [editor, setEditor] = useState(null);
    const [sections, setSections] = useState([]);
    const [selectedSection, setSelectedSection] = useState(null);
    const [device, setDevice] = useState('desktop');
    const [isPreview, setIsPreview] = useState(false);
    const [showPageSettings, setShowPageSettings] = useState(false);

    const editorRef = useRef(null);
    const versionRef = useRef(null);
    const hasUnsavedChangesRef = useRef(false);
    const canvasContainerRef = useRef(null);

    const { execute: executeGet } = useFetch(apiConfig.page.getById, { immediate: false });
    const { execute: executeAutosave } = useFetch(apiConfig.page.autosave, { immediate: false });
    const { execute: executePublish } = useFetch(apiConfig.page.publish, { immediate: false });
    const { execute: executeGetSections } = useFetch(apiConfig.section.getList, { immediate: false });

    useEffect(() => {
        executeGetSections({
            params: { size: 1000 },
            onCompleted: (res) => setSections(res?.data?.content || []),
            onError: () => showErrorMessage('Không thể tải danh sách section'),
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Selection made through SectionOutline (or a direct click in the canvas)
    // always resolves up to the nearest top-level section, so SectionEditPanel
    // shows that section's fields regardless of which of its descendants was
    // actually clicked.
    useEffect(() => {
        if (!editor) {
            setSelectedSection(null);
            return undefined;
        }

        const resolveSection = (component) => {
            const wrapper = editor.getWrapper();
            let node = component;
            while (node && node.parent() && node.parent() !== wrapper) {
                node = node.parent();
            }
            return node && node.parent() === wrapper ? node : null;
        };

        const handleSelect = (component) => {
            const section = component ? resolveSection(component) : null;
            setSelectedSection(section);
            if (section) {
                setShowPageSettings(false);
            }
        };
        const handleDeselect = () => setSelectedSection(null);

        editor.on('component:selected', handleSelect);
        editor.on('component:deselected', handleDeselect);
        editor.on('project:load', handleDeselect);

        return () => {
            editor.off('component:selected', handleSelect);
            editor.off('component:deselected', handleDeselect);
            editor.off('project:load', handleDeselect);
        };
    }, [editor]);

    // Toggling preview (or any other layout change) resizes the canvas
    // container via CSS, not a window resize event, so GrapesJS's cached
    // canvas offsets used to position the hover/select highlighter go stale.
    // Re-sync them on every actual size change, including mid-transition.
    useEffect(() => {
        if (!editor || !canvasContainerRef.current) return undefined;

        let rafId = null;
        const resizeObserver = new ResizeObserver(() => {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
                rafId = null;
                editor.refresh();
            });
        });
        resizeObserver.observe(canvasContainerRef.current);

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            resizeObserver.disconnect();
        };
    }, [editor]);

    useEffect(() => {
        executeGet({
            pathParams: { id },
            onCompleted: (res) => {
                setPageName(res.data.name);
                setPublishedAt(res.data.publishedAt);
                versionRef.current = res.data.version;
                setProjectData(res.data.projectData ? JSON.parse(res.data.projectData) : undefined);
                setShowTemplatePicker(!res.data.projectData);
                setLoading(false);
            },
            onError: () => {
                setNotFound(true);
                setLoading(false);
            },
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const doSave = useCallback(
        (onSaved) => {
            const editor = editorRef.current;
            if (!editor) return;
            setSaveStatus('saving');
            executeAutosave({
                data: {
                    id: Number(id),
                    projectData: editor.getProjectData(),
                    version: versionRef.current,
                },
                onCompleted: (res) => {
                    versionRef.current = res.data.version;
                    hasUnsavedChangesRef.current = false;
                    setSaveStatus('saved');
                    setLastSavedAt(new Date());
                    onSaved?.(res.data);
                },
                onError: (err) => {
                    setSaveStatus('error');
                    showErrorMessage(err?.message || translate.formatMessage(commonMessage.autoSaveFailed));
                },
            });
        },
        [id],
    );

    const debouncedSave = useMemo(() => debounce(() => doSave(), AUTOSAVE_DEBOUNCE_MS), [doSave]);

    useEffect(() => () => debouncedSave.cancel(), [debouncedSave]);

    const handleEditorUpdate = () => {
        hasUnsavedChangesRef.current = true;
        setSaveStatus('pending');
        debouncedSave();
    };

    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (hasUnsavedChangesRef.current) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, []);

    const handleSelectTemplate = (template) => {
        if (template) {
            setInitialHtml(template.html);
        }
        setShowTemplatePicker(false);
    };

    const handleRefreshCanvas = () => {
        const editor = editorRef.current;
        if (!editor) return;
        editor.loadProjectData(editor.getProjectData());
    };

    const handleManualSave = () => {
        debouncedSave.cancel();
        doSave();
    };

    const handleUndo = () => editor?.runCommand('core:undo');
    const handleRedo = () => editor?.runCommand('core:redo');

    const handleSetDevice = (id) => {
        editor?.setDevice(id);
        setDevice(id);
    };

    const handleTogglePreview = () => {
        if (!isPreview) {
            editor?.getSelectedAll().forEach((component) => editor.selectRemove(component));
        }
        setIsPreview((prev) => !prev);
    };

    const handleTogglePageSettings = () => {
        setShowPageSettings((prev) => {
            const next = !prev;
            if (next) {
                editor?.getSelectedAll().forEach((component) => editor.selectRemove(component));
            }
            return next;
        });
    };

    const handlePublish = () => {
        Modal.confirm({
            title: translate.formatMessage(commonMessage.publishConfirmTitle),
            content: translate.formatMessage(commonMessage.publishConfirmContent),
            okText: translate.formatMessage(commonMessage.publish),
            cancelText: translate.formatMessage(commonMessage.cancel),
            centered: true,
            onOk: () =>
                new Promise((resolve, reject) => {
                    debouncedSave.cancel();
                    doSave(() => {
                        executePublish({
                            data: { id: Number(id), config: {} },
                            onCompleted: (res) => {
                                setPublishedAt(res.data.publishedAt);
                                versionRef.current = res.data.version;
                                showSuccessMessage(translate.formatMessage(commonMessage.publishSuccess));
                                resolve();
                            },
                            onError: (err) => {
                                const message = Array.isArray(err?.data)
                                    ? err.data.map((e) => e.message).join(', ')
                                    : err?.message;
                                showErrorMessage(message || translate.formatMessage(commonMessage.publishFailed));
                                reject(err);
                            },
                        });
                    });
                }),
        });
    };

    if (loading) {
        return (
            <div className={styles.loadingWrapper}>
                <Spin size="large" />
            </div>
        );
    }

    if (notFound) {
        return (
            <div className={styles.notFoundWrapper}>
                <Empty description={translate.formatMessage(commonMessage.loadPageFailed)} />
                <Button onClick={() => navigate(pageOptions.listPageUrl)}>
                    {translate.formatMessage(commonMessage.backToList)}
                </Button>
            </div>
        );
    }

    if (showTemplatePicker) {
        return (
            <TemplatePicker
                pageName={pageName}
                onSelect={handleSelectTemplate}
                onBack={() => navigate(pageOptions.listPageUrl)}
            />
        );
    }

    const saveStatusText = {
        idle: '',
        pending: translate.formatMessage(commonMessage.autoSaving),
        saving: translate.formatMessage(commonMessage.autoSaving),
        saved: lastSavedAt
            ? translate.formatMessage(commonMessage.autoSaved, {
                  time: lastSavedAt.toLocaleTimeString('vi-VN'),
              })
            : '',
        error: translate.formatMessage(commonMessage.autoSaveFailed),
    }[saveStatus];

    return (
        <div className={styles.editorPage}>
            <div className={styles.toolbar}>
                <Space>
                    <BaseTooltip title={translate.formatMessage(commonMessage.backToList)}>
                        <Button
                            type="text"
                            icon={<ArrowLeftOutlined />}
                            onClick={() => navigate(pageOptions.listPageUrl)}
                        />
                    </BaseTooltip>
                    <Text strong>{pageName}</Text>
                    {publishedAt ? (
                        <Tag color="green">{translate.formatMessage(commonMessage.published)}</Tag>
                    ) : (
                        <Tag>{translate.formatMessage(commonMessage.draft)}</Tag>
                    )}
                    {saveStatusText && (
                        <Text type="secondary" className={styles.saveStatus}>
                            {saveStatusText}
                        </Text>
                    )}
                </Space>
                <Space className={styles.toolbarCenter}>
                    <Radio.Group value={device} onChange={(e) => handleSetDevice(e.target.value)}>
                        <Radio.Button value="desktop" title={translate.formatMessage(commonMessage.desktopDevice)}>
                            <DesktopOutlined />
                        </Radio.Button>
                        <Radio.Button value="tablet" title={translate.formatMessage(commonMessage.tabletDevice)}>
                            <TabletOutlined />
                        </Radio.Button>
                        <Radio.Button value="mobile" title={translate.formatMessage(commonMessage.mobileDevice)}>
                            <MobileOutlined />
                        </Radio.Button>
                    </Radio.Group>
                </Space>
                <Space>
                    {!isPreview && (
                        <>
                            <BaseTooltip title={translate.formatMessage(commonMessage.undo)}>
                                <Button type="text" icon={<UndoOutlined />} onClick={handleUndo} />
                            </BaseTooltip>
                            <BaseTooltip title={translate.formatMessage(commonMessage.redo)}>
                                <Button type="text" icon={<RedoOutlined />} onClick={handleRedo} />
                            </BaseTooltip>
                            <BaseTooltip title={translate.formatMessage(commonMessage.refreshCanvas)}>
                                <Button type="text" icon={<ReloadOutlined />} onClick={handleRefreshCanvas} />
                            </BaseTooltip>
                            <BaseTooltip title={translate.formatMessage(commonMessage.pageSettings)}>
                                <Button
                                    type={showPageSettings ? 'primary' : 'text'}
                                    icon={<SettingOutlined />}
                                    onClick={handleTogglePageSettings}
                                />
                            </BaseTooltip>
                        </>
                    )}
                    <Button icon={<EyeOutlined />} onClick={handleTogglePreview}>
                        {translate.formatMessage(isPreview ? commonMessage.exitPreview : commonMessage.preview)}
                    </Button>
                    <Button icon={<SaveOutlined />} loading={saveStatus === 'saving'} onClick={handleManualSave}>
                        {translate.formatMessage(commonMessage.save)}
                    </Button>
                    <Button type="primary" icon={<CloudUploadOutlined />} onClick={handlePublish}>
                        {translate.formatMessage(commonMessage.publish)}
                    </Button>
                </Space>
            </div>
            <div className={styles.canvasWrapper}>
                <div className={`${styles.outlineWrap} ${isPreview ? styles.panelCollapsed : ''}`}>
                    <SectionOutline
                        key="outline"
                        editor={editor}
                        sections={sections}
                        selectedId={selectedSection?.getId()}
                    />
                </div>
                <div ref={canvasContainerRef} style={{ height: '100%', flex: 1, minWidth: 0 }}>
                    <PageCanvasEditor
                        key="canvas"
                        projectData={projectData}
                        initialHtml={initialHtml}
                        style={{ height: '100%', width: '100%' }}
                        onEditor={(nextEditor) => {
                            editorRef.current = nextEditor;
                            setEditor(nextEditor);
                        }}
                        onUpdate={handleEditorUpdate}
                        onSave={handleManualSave}
                    />
                </div>
                <div className={`${styles.editPanelWrap} ${isPreview ? styles.panelCollapsed : ''}`}>
                    {editor && showPageSettings ? (
                        <PageSettingsPanel key="page-settings" editor={editor} />
                    ) : (
                        <SectionEditPanel key="edit-panel" editor={editor} section={selectedSection} />
                    )}
                </div>
            </div>
        </div>
    );
};

export default PageBuilderEditor;
