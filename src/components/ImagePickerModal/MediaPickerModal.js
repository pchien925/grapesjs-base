import { CheckOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import apiConfig from '@constants/apiConfig';
import useFetch from '@hooks/useFetch';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { showErrorMessage } from '@services/notifyService';
import { Button, Flex, Image, List, Modal, Spin, Tabs, Upload } from 'antd';
import ImgCrop from 'antd-img-crop';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import buildMediaUrl from './buildMediaUrl';
import styles from './index.module.scss';

const PAGE_SIZE = 30;

// Trigger-less media picker: `open` is fully controlled by the caller, so it
// can be dropped into any UI (a Form field's own trigger, or a plain button
// like SectionEditPanel's "Đổi ảnh"). `onSelect` always receives the final,
// ready-to-render URL (already resolved through `buildMediaUrl`) - callers
// never need to resolve it again before using it as an <img src> or CSS url().
const MediaPickerModal = ({
    open,
    onCancel,
    onSelect,
    accept = 'image/*',
    isNoCrop = true,
    aspect = 1,
    title,
    kind,
}) => {
    const translate = useTranslate();

    const [activeTab, setActiveTab] = useState('library');
    const [selectedImage, setSelectedImage] = useState(null);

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
                params: { page, size: PAGE_SIZE, ...(kind ? { kind } : {}) },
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
        [executeGetList, kind],
    );

    useEffect(() => {
        if (!open) return;

        setImages([]);
        setCurrentPage(0);
        setHasMore(true);
        setSelectedImage(null);
        setActiveTab('library');
        isFetchingRef.current = false;
        fetchImages(0);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    useEffect(() => {
        if (!open) return;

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
    }, [open, hasMore, loadingMore, currentPage, fetchImages]);

    const handleUpload = ({ file, onSuccess, onError }) => {
        executeUpload({
            data: { file, ...(kind ? { kind } : {}) },
            onCompleted: (response) => {
                if (response.result === true) {
                    onSuccess?.(response);
                    onSelect?.(buildMediaUrl(response.data.url));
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
        onSelect?.(buildMediaUrl(selectedImage));
    };

    return (
        <Modal
            open={open}
            title={title || translate.formatMessage(commonMessage.media)}
            width={800}
            onCancel={onCancel}
            destroyOnClose
            footer={
                activeTab === 'library' ? (
                    <Flex justify="end" gap={8}>
                        <Button icon={<StopOutlined />} onClick={onCancel}>
                            {translate.formatMessage(commonMessage.cancel)}
                        </Button>
                        <Button type="primary" icon={<CheckOutlined />} disabled={!selectedImage} onClick={handleOk}>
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
                                                    <Image src={buildMediaUrl(item.url)} width="100%" preview={false} />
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
    );
};

export default MediaPickerModal;
