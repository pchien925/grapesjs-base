import { DeleteOutlined, EditOutlined, FormOutlined } from '@ant-design/icons';
import { BaseTable, BaseTooltip, ListPage, PageWrapper } from '@itz/react-cms-element';
import { DEFAULT_FORMAT, DEFAULT_TABLE_ITEM_SIZE } from '@constants';
import apiConfig from '@constants/apiConfig';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { Button, Empty, Tag } from 'antd';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { convertUtcToLocalTime } from '@itz/react-utils';

const SectionListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const navigate = useNavigate();

    const { data, mixinFuncs, queryFilter, loading, pagination } = useListBase({
        apiConfig: apiConfig.section,
        options: {
            pageSize: DEFAULT_TABLE_ITEM_SIZE,
            objectName: translate.formatMessage(pageOptions.objectName),
        },
        override: (funcs) => {
            funcs.getItemDetailLink = (dataRow) => `/sections/${dataRow.id}/editor`;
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
                editInfo: (record) => (
                    <BaseTooltip title={translate.formatMessage(commonMessage.editSectionInfo)}>
                        <Button
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/sections/${record.id}`);
                            }}
                            type="link"
                            style={{ padding: 0 }}
                        >
                            <FormOutlined />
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
        { title: translate.formatMessage(commonMessage.sectionName), dataIndex: 'name' },
        {
            title: translate.formatMessage(commonMessage.status),
            dataIndex: 'isLock',
            width: 160,
            align: 'center',
            render: (isLock) =>
                isLock ? (
                    <Tag color="red">{translate.formatMessage(commonMessage.locked)}</Tag>
                ) : (
                    <Tag color="green">{translate.formatMessage(commonMessage.unlocked)}</Tag>
                ),
        },
        {
            title: translate.formatMessage(commonMessage.modifiedDate),
            dataIndex: 'modifiedDate',
            width: 180,
            render: (value) => convertUtcToLocalTime(value, DEFAULT_FORMAT, DEFAULT_FORMAT),
        },
        mixinFuncs.renderActionColumn({ edit: true, editInfo: true, delete: true }, { width: 160 }),
    ];

    const searchFields = [
        {
            key: 'name',
            placeholder: translate.formatMessage(commonMessage.sectionName),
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

export default SectionListPage;
