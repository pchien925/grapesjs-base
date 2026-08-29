import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { AppConstants } from '@constants';
import apiConfig from '@constants/apiConfig';
import useFetch from '@hooks/useFetch';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import { ListPage, PageWrapper } from '@itz/react-cms-element';
import { commonMessage } from '@locales/intl';
import { showErrorMessage, showSuccessMessage } from '@services/notifyService';
import { Button, Empty, Flex, Pagination, Tooltip, Upload } from 'antd';
import React from 'react';

import styles from './index.module.scss';

const buildMediaUrl = (url) => {
    if (!url) return '';
    if (/^https?:\/\//i.test(url)) return url;
    return `${AppConstants.contentRootUrl}${url}`;
};

const MEDIA_PAGE_SIZE = 27;

const MediaListPage = () => {
    const translate = useTranslate();

    const { execute: executeCreate, loading: loadingCreate } = useFetch(apiConfig.mediaLibrary.create, {
        immediate: false,
    });

    const { data, mixinFuncs, loading, pagination } = useListBase({
        apiConfig: apiConfig.mediaLibrary,
        options: {
            pageSize: MEDIA_PAGE_SIZE,
            objectName: translate.formatMessage(commonMessage.media),
        },
    });

    const onUploadFile = ({ file, onSuccess, onError }) => {
        executeCreate({
            data: { file },
            onCompleted: (response) => {
                if (response.result === true) {
                    onSuccess?.(response);
                    mixinFuncs.getList();
                    showSuccessMessage(translate.formatMessage(commonMessage.uploadMediaSuccess));
                }
            },
            onError: (error) => {
                onError?.(error);
                showErrorMessage(translate.formatMessage(commonMessage.uploadMediaFailed));
            },
        });
    };

    return (
        <PageWrapper routes={[{ breadcrumbName: translate.formatMessage(commonMessage.media) }]}>
            <ListPage
                searchForm={
                    <Flex justify="space-between" align="center" wrap="wrap" gap={12} style={{ marginBottom: 16 }}>
                        <div></div>
                        <Upload
                            accept="image/*,.svg"
                            name="file"
                            multiple
                            customRequest={onUploadFile}
                            showUploadList={false}
                            disabled={loadingCreate}
                        >
                            <Button icon={<PlusOutlined />} loading={loadingCreate} type="primary">
                                {translate.formatMessage(commonMessage.uploadMedia)}
                            </Button>
                        </Upload>
                    </Flex>
                }
                baseTable={
                    <>
                        <div className={styles.gridWrapper}>
                            {data?.length > 0 ? (
                                data.map((item) => (
                                    <div key={item.id} className={styles.imageWrapper}>
                                        <img src={buildMediaUrl(item.url)} alt="" />
                                        <div className={styles.iconFooter}>
                                            <Tooltip title={item.url}>
                                                <span>{item.url?.split('/').pop()}</span>
                                            </Tooltip>
                                            <Tooltip title={translate.formatMessage(commonMessage.deleteMedia)}>
                                                <Button
                                                    className={styles.deleteButton}
                                                    type="text"
                                                    danger
                                                    icon={<DeleteOutlined />}
                                                    onClick={() => mixinFuncs.showDeleteItemConfirm(item.id)}
                                                />
                                            </Tooltip>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <Empty
                                    style={{ gridColumn: '1 / -1', marginTop: 40 }}
                                    description={translate.formatMessage(commonMessage.noMedia)}
                                />
                            )}
                        </div>
                        {pagination.total > pagination.pageSize && (
                            <Flex justify="flex-end" style={{ marginTop: 16 }}>
                                <Pagination
                                    current={pagination.current}
                                    pageSize={pagination.pageSize}
                                    total={pagination.total}
                                    onChange={(page) => mixinFuncs.changePagination({ current: page })}
                                    showSizeChanger={false}
                                />
                            </Flex>
                        )}
                    </>
                }
                loading={loading}
            />
        </PageWrapper>
    );
};

export default MediaListPage;
