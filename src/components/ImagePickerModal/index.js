import { CheckOutlined, CloseCircleFilled, PlusOutlined, StopOutlined } from '@ant-design/icons';
import { AppConstants } from '@constants';
import apiConfig from '@constants/apiConfig';
import useFetch from '@hooks/useFetch';
import useFormField from '@hooks/useFormField';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { showErrorMessage } from '@services/notifyService';
import { Button, Flex, Form, Image, List, Modal, Spin, Tabs, Upload } from 'antd';
import ImgCrop from 'antd-img-crop';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import styles from './index.module.scss';

const PAGE_SIZE = 30;

const buildMediaUrl = (url) => {
    if (!url) return '';
    if (/^https?:\/\//i.test(url)) return url;
    return `${AppConstants.contentRootUrl}${url}`;
};

const ImagePickerModal = ({
    name,
    label,
    value,
    onChange,
    required = false,
    formItemProps,
    valuePropName,
    accept = 'image/*',
    width = 120,
    height = 120,
    aspect = 1,
    isNoCrop = true,
    ...props
}) => {
    const translate = useTranslate();
    const { rules } = useFormField({ required, ...props });

    const [visible, setVisible] = useState(false);
    const [activeTab, setActiveTab] = useState('library');
    const [selectedImage, setSelectedImage] = useState(value || null);

    const [images, setImages] = useState([]);
    const [currentPage, setCurrentPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    const sentinelRef = useRef(null);
    const scrollContainerRef = useRef(null);
    const isFetchingRef = useRef(false);

    const { execute: executeGetList } = useFetch(apiConfig.mediaLibrary.getList, { immediate: false });
    const { execute: executeUpload, loading: uploading } = useFetch(apiConfig.mediaLibrary.create, {
        immediate: false,
    });

    const fetchImages = useCallback(
        (page) => {
            if (isFetchingRef.current) return;

            isFetchingRef.current = true;
            setLoadingMore(true);

            executeGetList({
                params: { page, size: PAGE_SIZE },
                onCompleted: (response) => {
                    const newItems = response?.data?.content || [];
                    const totalPages = response?.data?.totalPages || 1;

                    setImages((prev) => (page === 0 ? newItems : [...prev, ...newItems]));
                    setHasMore(page < totalPages - 1);
                    setCurrentPage(page);
                    setLoadingMore(false);
                    isFetchingRef.current = false;
                },
                onError: () => {
                    setLoadingMore(false);
                    isFetchingRef.current = false;
                },
            });
        },
        [executeGetList],
    );

    useEffect(() => {
        if (!visible) return;

        setImages([]);
        setCurrentPage(0);
        setHasMore(true);
        setSelectedImage(value || null);
        setActiveTab('library');
        isFetchingRef.current = false;
        fetchImages(0);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [visible]);

    useEffect(() => {
        if (!visible) return;

        const sentinel = sentinelRef.current;
        if (!sentinel) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && !loadingMore && !isFetchingRef.current) {
                    fetchImages(currentPage + 1);
                }
            },
            { root: scrollContainerRef.current, rootMargin: '100px', threshold: 0.1 },
        );

        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [visible, hasMore, loadingMore, currentPage, fetchImages]);

    const handleUpload = ({ file, onSuccess, onError }) => {
        executeUpload({
            data: { file },
            onCompleted: (response) => {
                if (response.result === true) {
                    onSuccess?.(response);
                    onChange?.(response.data.url);
                    setVisible(false);
                } else {
                    onError?.(response);
                }
            },
            onError: (error) => {
                onError?.(error);
                showErrorMessage(translate.formatMessage(commonMessage.uploadMediaFailed));
            },
        });
    };

    const handleOk = () => {
        if (!selectedImage) return;
        onChange?.(selectedImage);
        setVisible(false);
    };

    const handleCancel = () => setVisible(false);

    return (
        <Form.Item
            {...formItemProps}
            label={label}
            name={name}
            rules={rules}
            valuePropName={valuePropName || 'value'}
        >
            <div>
                <div className={styles.trigger} style={{ width, height }} onClick={() => setVisible(true)}>
                    {value ? (
                        <>
                            <img className={styles.preview} src={buildMediaUrl(value)} alt="" />
                            <div className={styles.overlay}>{translate.formatMessage(commonMessage.update)}</div>
                            <CloseCircleFilled
                                className={styles.removeIcon}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onChange?.(undefined);
                                }}
                            />
                        </>
                    ) : (
                        <>
                            <PlusOutlined />
                            <div>{translate.formatMessage(commonMessage.uploadMedia)}</div>
                        </>
                    )}
                </div>

                <Modal
                    open={visible}
                    title={translate.formatMessage(commonMessage.media)}
                    width={800}
                    onCancel={handleCancel}
                    destroyOnClose
                    footer={
                        activeTab === 'library' ? (
                            <Flex justify="end" gap={8}>
                                <Button icon={<StopOutlined />} onClick={handleCancel}>
                                    {translate.formatMessage(commonMessage.cancel)}
                                </Button>
                                <Button
                                    type="primary"
                                    icon={<CheckOutlined />}
                                    disabled={!selectedImage}
                                    onClick={handleOk}
                                >
                                    {translate.formatMessage(commonMessage.confirm)}
                                </Button>
                            </Flex>
                        ) : null
                    }
                >
                    <Tabs
                        activeKey={activeTab}
                        onChange={setActiveTab}
                        items={[
                            {
                                key: 'library',
                                label: translate.formatMessage(commonMessage.media),
                                children: (
                                    <div ref={scrollContainerRef} className={styles.libraryScroll}>
                                        {loadingMore && images.length === 0 ? (
                                            <Flex justify="center" style={{ padding: 24 }}>
                                                <Spin />
                                            </Flex>
                                        ) : (
                                            <List
                                                grid={{ gutter: 12, column: 5 }}
                                                dataSource={images}
                                                renderItem={(item) => (
                                                    <List.Item>
                                                        <div
                                                            className={
                                                                selectedImage === item.url
                                                                    ? `${styles.libraryItem} ${styles.libraryItemSelected}`
                                                                    : styles.libraryItem
                                                            }
                                                            onClick={() => setSelectedImage(item.url)}
                                                        >
                                                            <Image
                                                                src={buildMediaUrl(item.url)}
                                                                width="100%"
                                                                preview={false}
                                                            />
                                                        </div>
                                                    </List.Item>
                                                )}
                                            />
                                        )}
                                        <div ref={sentinelRef} style={{ height: 1 }} />
                                        {loadingMore && images.length > 0 && (
                                            <Flex justify="center" style={{ paddingBottom: 12 }}>
                                                <Spin size="small" />
                                            </Flex>
                                        )}
                                    </div>
                                ),
                            },
                            {
                                key: 'upload',
                                label: translate.formatMessage(commonMessage.uploadMedia),
                                children: (
                                    <Flex justify="center" align="center" style={{ padding: '48px 0' }}>
                                        {isNoCrop ? (
                                            <Upload
                                                accept={accept}
                                                showUploadList={false}
                                                customRequest={handleUpload}
                                                disabled={uploading}
                                            >
                                                <Button icon={<PlusOutlined />} loading={uploading}>
                                                    {translate.formatMessage(commonMessage.uploadMedia)}
                                                </Button>
                                            </Upload>
                                        ) : (
                                            <ImgCrop aspect={aspect} fillColor="transparent" quality={1}>
                                                <Upload
                                                    accept={accept}
                                                    showUploadList={false}
                                                    customRequest={handleUpload}
                                                    disabled={uploading}
                                                >
                                                    <Button icon={<PlusOutlined />} loading={uploading}>
                                                        {translate.formatMessage(commonMessage.uploadMedia)}
                                                    </Button>
                                                </Upload>
                                            </ImgCrop>
                                        )}
                                    </Flex>
                                ),
                            },
                        ]}
                    />
                </Modal>
            </div>
        </Form.Item>
    );
};

export default ImagePickerModal;
