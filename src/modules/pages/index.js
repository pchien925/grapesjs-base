import { CloudUploadOutlined, DeleteOutlined, EditOutlined, RollbackOutlined } from '@ant-design/icons';
import { BaseTable, BaseTooltip, ListPage, PageWrapper } from '@itz/react-cms-element';
import { DEFAULT_FORMAT, DEFAULT_TABLE_ITEM_SIZE } from '@constants';
import apiConfig from '@constants/apiConfig';
import { FieldTypes } from '@constants/formConfig';
import { pageStatusOptions } from '@constants/masterData';
import useFetch from '@hooks/useFetch';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { showErrorMessage, showSuccessMessage } from '@services/notifyService';
import { Button, Empty, Modal, Tag } from 'antd';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { convertUtcToLocalTime } from '@itz/react-utils';

const DEFAULT_PAGE_STATUS_FILTER = 'false';

const PageListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const navigate = useNavigate();
    const pageStatusValue = translate.formatKeys(pageStatusOptions, ['label']);

    const { execute: executeCreateDraft } = useFetch(apiConfig.page.createDraft, { immediate: false });
    const { execute: executePublicVersion } = useFetch(apiConfig.page.publicVersion, { immediate: false });

    const { data, mixinFuncs, queryFilter, loading, pagination } = useListBase({
        apiConfig: apiConfig.page,
        options: {
            pageSize: DEFAULT_TABLE_ITEM_SIZE,
            objectName: translate.formatMessage(pageOptions.objectName),
        },
        override: (funcs) => {
            funcs.getItemDetailLink = (dataRow) => `/pages/${dataRow.id}/editor`;

            funcs.getList = () => {
                const filter = { ...queryFilter };
                if (filter.isDraft === undefined) {
                    filter.isDraft = DEFAULT_PAGE_STATUS_FILTER;
                }
                const params = mixinFuncs.prepareGetListParams(filter);
                mixinFuncs.handleFetchList({ ...params });
            };

            funcs.handleCreateDraft = (id) => {
                executeCreateDraft({
                    data: { id },
                    onCompleted: () => {
                        showSuccessMessage(translate.formatMessage(commonMessage.createDraftSuccess));
                        mixinFuncs.getList();
                    },
                    onError: (err) => {
                        showErrorMessage(err?.message || translate.formatMessage(commonMessage.createDraftFailed));
                    },
                });
            };

            funcs.showPublicVersionConfirm = (id) => {
                Modal.confirm({
                    title: translate.formatMessage(commonMessage.publishVersionConfirmTitle),
                    content: translate.formatMessage(commonMessage.publishVersionConfirmContent),
                    okText: translate.formatMessage(commonMessage.publish),
                    cancelText: translate.formatMessage(commonMessage.cancel),
                    centered: true,
                    onOk: () =>
                        new Promise((resolve, reject) => {
                            executePublicVersion({
                                data: { id },
                                onCompleted: () => {
                                    showSuccessMessage(translate.formatMessage(commonMessage.publishSuccess));
                                    mixinFuncs.getList();
                                    resolve();
                                },
                                onError: (err) => {
                                    showErrorMessage(err?.message || translate.formatMessage(commonMessage.publishFailed));
                                    reject(err);
                                },
                            });
                        }),
                });
            };

            funcs.additionalActionColumnButtons = () => ({
                edit: (record) => (
                    <BaseTooltip type="edit" objectName={translate.formatMessage(pageOptions.objectName)}>
                        <Button
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(mixinFuncs.getItemDetailLink(record));
                            }}
                            type="link"
                            style={{ padding: 0 }}
                        >
                            <EditOutlined />
                        </Button>
                    </BaseTooltip>
                ),
                createDraft: (record) => (
                    <BaseTooltip title={translate.formatMessage(commonMessage.createDraft)}>
                        <Button
                            disabled={!!record.isDraft}
                            onClick={(e) => {
                                e.stopPropagation();
                                mixinFuncs.handleCreateDraft(record.id);
                            }}
                            type="link"
                            style={{ padding: 0 }}
                        >
                            <RollbackOutlined />
                        </Button>
                    </BaseTooltip>
                ),
                publicVersion: (record) => (
                    <BaseTooltip title={translate.formatMessage(commonMessage.publish)}>
                        <Button
                            disabled={!record.isDraft}
                            onClick={(e) => {
                                e.stopPropagation();
                                mixinFuncs.showPublicVersionConfirm(record.id);
                            }}
                            type="link"
                            style={{ padding: 0 }}
                        >
                            <CloudUploadOutlined />
                        </Button>
                    </BaseTooltip>
                ),
                delete: (record) => (
                    <BaseTooltip type="delete" objectName={translate.formatMessage(pageOptions.objectName)}>
                        <Button
                            type="link"
                            onClick={(e) => {
                                e.stopPropagation();
                                mixinFuncs.showDeleteItemConfirm(record.id);
                            }}
                            style={{ padding: 0 }}
                        >
                            <DeleteOutlined style={{ color: 'red' }} />
                        </Button>
                    </BaseTooltip>
                ),
            });
        },
    });

    const columns = [
        { title: translate.formatMessage(commonMessage.pageName), dataIndex: 'name' },
        { title: translate.formatMessage(commonMessage.slug), dataIndex: 'slug', width: 260 },
        {
            title: translate.formatMessage(commonMessage.status),
            dataIndex: 'isDraft',
            width: 160,
            align: 'center',
            render: (isDraft) =>
                isDraft ? (
                    <Tag>{translate.formatMessage(commonMessage.draft)}</Tag>
                ) : (
                    <Tag>{translate.formatMessage(commonMessage.published)}</Tag>
                ),
        },
        {
            title: translate.formatMessage(commonMessage.modifiedDate),
            dataIndex: 'modifiedDate',
            width: 180,
            render: (value) => convertUtcToLocalTime(value, DEFAULT_FORMAT, DEFAULT_FORMAT),
        },
        mixinFuncs.renderActionColumn({ edit: true, createDraft: true, publicVersion: true, delete: true }, { width: 160 }),
    ];

    const searchFields = [
        {
            key: 'name',
            placeholder: translate.formatMessage(commonMessage.pageName),
        },
        {
            key: 'slug',
            placeholder: translate.formatMessage(commonMessage.slug),
            type: FieldTypes.STRING,
        },
        {
            key: 'isDraft',
            placeholder: translate.formatMessage(commonMessage.status),
            type: FieldTypes.SELECT,
            options: pageStatusValue,
            submitOnChanged: true,
        },
    ];

    return (
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate)}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({
                    fields: searchFields,
                    initialValues: { isDraft: DEFAULT_PAGE_STATUS_FILTER, ...queryFilter },
                })}
                actionBar={mixinFuncs.renderActionBar()}
                baseTable={
                    <BaseTable
                        onChange={mixinFuncs.changePagination}
                        columns={columns}
                        dataSource={data}
                        loading={loading}
                        rowKey={(record) => record.id}
                        pagination={pagination}
                        locale={{
                            emptyText: <Empty description={translate.formatMessage(commonMessage.noData)} />,
                        }}
                    />
                }
            />
        </PageWrapper>
    );
};

export default PageListPage;
