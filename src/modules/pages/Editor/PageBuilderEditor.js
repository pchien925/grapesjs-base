import { ArrowLeftOutlined, CloudUploadOutlined, SaveOutlined } from '@ant-design/icons';
import apiConfig from '@constants/apiConfig';
import useFetch from '@hooks/useFetch';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { showErrorMessage, showSuccessMessage } from '@services/notifyService';
import { Button, Empty, Modal, Space, Tag, Typography } from 'antd';
import debounce from 'lodash/debounce';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import GrapesEditor from './GrapesEditor';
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

    const editorRef = useRef(null);
    const versionRef = useRef(null);
    const hasUnsavedChangesRef = useRef(false);

    const { execute: executeGet } = useFetch(apiConfig.page.getById, { immediate: false });
    const { execute: executeAutosave } = useFetch(apiConfig.page.autosave, { immediate: false });
    const { execute: executePublish } = useFetch(apiConfig.page.publish, { immediate: false });

    useEffect(() => {
        executeGet({
            pathParams: { id },
            onCompleted: (res) => {
                setPageName(res.data.name);
                setPublishedAt(res.data.publishedAt);
                versionRef.current = res.data.version;
                setProjectData(res.data.projectData ? JSON.parse(res.data.projectData) : undefined);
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

    const handleManualSave = () => {
        debouncedSave.cancel();
        doSave();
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
                    <Button
                        type="text"
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate(pageOptions.listPageUrl)}
                    />
                    <Text strong>{pageName}</Text>
                    {publishedAt ? (
                        <Tag color="green">{translate.formatMessage(commonMessage.published)}</Tag>
                    ) : (
                        <Tag>{translate.formatMessage(commonMessage.draft)}</Tag>
                    )}
                </Space>
                <Space>
                    <Text type="secondary" className={styles.saveStatus}>
                        {saveStatusText}
                    </Text>
                    <Button icon={<SaveOutlined />} loading={saveStatus === 'saving'} onClick={handleManualSave}>
                        {translate.formatMessage(commonMessage.save)}
                    </Button>
                    <Button type="primary" icon={<CloudUploadOutlined />} onClick={handlePublish}>
                        {translate.formatMessage(commonMessage.publish)}
                    </Button>
                </Space>
            </div>
            <div className={styles.canvasWrapper}>
                {!loading && (
                    <GrapesEditor
                        projectData={projectData}
                        style={{ height: '100%' }}
                        onEditor={(editor) => {
                            editorRef.current = editor;
                        }}
                        onUpdate={handleEditorUpdate}
                        onSave={handleManualSave}
                    />
                )}
            </div>
        </div>
    );
};

export default PageBuilderEditor;
