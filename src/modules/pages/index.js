import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { BaseTable, BaseTooltip, ListPage, PageWrapper } from '@itz/react-cms-element';
import { DEFAULT_TABLE_ITEM_SIZE } from '@constants';
import apiConfig from '@constants/apiConfig';
import { FieldTypes } from '@constants/formConfig';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { Button, Empty, Tag } from 'antd';
import React from 'react';
import { useNavigate } from 'react-router-dom';

const PageListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const navigate = useNavigate();

    const { data, mixinFuncs, queryFilter, loading, pagination } = useListBase({
        apiConfig: apiConfig.page,
        options: {
            pageSize: DEFAULT_TABLE_ITEM_SIZE,
            objectName: translate.formatMessage(pageOptions.objectName),
        },
        override: (funcs) => {
            funcs.getItemDetailLink = (dataRow) => `/pages/${dataRow.id}/editor`;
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
            dataIndex: 'publishedAt',
            width: 160,
            align: 'center',
            render: (publishedAt) =>
                publishedAt ? (
                    <Tag color="green">{translate.formatMessage(commonMessage.published)}</Tag>
                ) : (
                    <Tag>{translate.formatMessage(commonMessage.draft)}</Tag>
                ),
        },
        {
            title: translate.formatMessage(commonMessage.modifiedDate),
            dataIndex: 'modifiedDate',
            width: 180,
            render: (value) => (value ? new Date(value).toLocaleString('vi-VN') : ''),
        },
        mixinFuncs.renderActionColumn({ edit: true, delete: true }, { width: 120 }),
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
    ];

    return (
        <PageWrapper routes={pageOptions.renderBreadcrumbs(commonMessage, translate)}>
            <ListPage
                searchForm={mixinFuncs.renderSearchForm({ fields: searchFields, initialValues: queryFilter })}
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
