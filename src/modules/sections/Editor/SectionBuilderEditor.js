import { ArrowLeftOutlined, LockOutlined, ReloadOutlined, SaveOutlined, UnlockOutlined } from '@ant-design/icons';
import apiConfig from '@constants/apiConfig';
import useFetch from '@hooks/useFetch';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { showErrorMessage } from '@services/notifyService';
import GrapesEditor from '@modules/pages/Editor/GrapesEditor';
import { Button, Empty, Space, Spin, Switch, Tag, Typography } from 'antd';
import debounce from 'lodash/debounce';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styles from './SectionBuilderEditor.module.scss';

const { Text } = Typography;

const AUTOSAVE_DEBOUNCE_MS = 2000;

// New sections are created with a placeholder `projectData: '{}'` (see SectionCreateSavePage —
// CreateSectionForm requires the field non-null). That placeholder has no `pages` array, so it's
// not a loadable GrapesJS project — treat it (and any other malformed value) as a blank canvas.
const parseProjectData = (raw) => {
    if (!raw) return undefined;
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed?.pages) ? parsed : undefined;
    } catch {
        return undefined;
    }
};

// Section entity has no `version` field (unlike page), so no optimistic-locking here —
// update always overwrites with whatever the current editor state is.
const SectionBuilderEditor = ({ pageOptions }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const translate = useTranslate();

    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [sectionName, setSectionName] = useState('');
    const [isLock, setIsLock] = useState(false);
    const [projectData, setProjectData] = useState(undefined);
    const [saveStatus, setSaveStatus] = useState('idle');
    const [lastSavedAt, setLastSavedAt] = useState(null);

    const editorRef = useRef(null);
    const sectionNameRef = useRef('');
    const isLockRef = useRef(false);
    const hasUnsavedChangesRef = useRef(false);

    const { execute: executeGet } = useFetch(apiConfig.section.getById, { immediate: false });
    const { execute: executeUpdate } = useFetch(apiConfig.section.update, { immediate: false });

    useEffect(() => {
        executeGet({
            pathParams: { id },
            onCompleted: (res) => {
                setSectionName(res.data.name);
                sectionNameRef.current = res.data.name;
                setIsLock(!!res.data.isLock);
                isLockRef.current = !!res.data.isLock;
                setProjectData(parseProjectData(res.data.projectData));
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
            executeUpdate({
                data: {
                    id: Number(id),
                    name: sectionNameRef.current,
                    isLock: isLockRef.current,
                    projectData: JSON.stringify(editor.getProjectData()),
                },
                onCompleted: () => {
                    hasUnsavedChangesRef.current = false;
                    setSaveStatus('saved');
                    setLastSavedAt(new Date());
                    // PUT /v1/section/update returns ApiMessageDtoVoid (no SectionDto echoed back),
                    // so refetch to confirm what the server actually persisted for isLock — do NOT
                    // trust the update response body for this.
                    executeGet({
                        pathParams: { id },
                        onCompleted: (getRes) => {
                            setIsLock(!!getRes.data.isLock);
                            isLockRef.current = !!getRes.data.isLock;
                        },
                    });
                    onSaved?.();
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

    const handleRefreshCanvas = () => {
        const editor = editorRef.current;
        if (!editor) return;
        editor.loadProjectData(editor.getProjectData());
    };

    const handleManualSave = () => {
        debouncedSave.cancel();
        doSave();
    };

    const handleToggleLock = (checked) => {
        setIsLock(checked);
        isLockRef.current = checked;
        debouncedSave.cancel();
        doSave();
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
                <Empty description={translate.formatMessage(commonMessage.loadSectionFailed)} />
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
                    <Text strong>{sectionName}</Text>
                    {isLock ? (
                        <Tag color="red">{translate.formatMessage(commonMessage.locked)}</Tag>
                    ) : (
                        <Tag color="green">{translate.formatMessage(commonMessage.unlocked)}</Tag>
                    )}
                </Space>
                <Space>
                    <Text type="secondary" className={styles.saveStatus}>
                        {saveStatusText}
                    </Text>
                    <Switch
                        checked={isLock}
                        onChange={handleToggleLock}
                        checkedChildren={<LockOutlined />}
                        unCheckedChildren={<UnlockOutlined />}
                        title={translate.formatMessage(
                            isLock ? commonMessage.unlockSection : commonMessage.lockSection,
                        )}
                    />
                    <Button
                        type="text"
                        icon={<ReloadOutlined />}
                        title={translate.formatMessage(commonMessage.refreshCanvas)}
                        onClick={handleRefreshCanvas}
                    />
                    <Button icon={<SaveOutlined />} loading={saveStatus === 'saving'} onClick={handleManualSave}>
                        {translate.formatMessage(commonMessage.save)}
                    </Button>
                </Space>
            </div>
            <div className={styles.canvasWrapper}>
                <GrapesEditor
                    projectData={projectData}
                    style={{ height: '100%' }}
                    onEditor={(editor) => {
                        editorRef.current = editor;
                    }}
                    onUpdate={handleEditorUpdate}
                    onSave={handleManualSave}
                />
            </div>
        </div>
    );
};

export default SectionBuilderEditor;
