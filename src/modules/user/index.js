import { DeleteOutlined, EditOutlined, UserOutlined, ReloadOutlined } from '@ant-design/icons';
import { BaseTable, PageWrapper, ListPage, BaseTooltip, AvatarField, TextField } from '@itz/react-cms-element';
import { AppConstants, DEFAULT_TABLE_ITEM_SIZE, KIND_ADMIN, STATUS_DELETE } from '@constants';
import apiConfig from '@constants/apiConfig';
import { FieldTypes } from '@constants/formConfig';
import { statusOptions } from '@constants/masterData';
import useListBase from '@hooks/useListBase';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { Button, Empty } from 'antd';
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useFetch from '@hooks/useFetch';
import { showErrorMessage, showSuccessMessage } from '@itz/react-utils';
import { getIsMfaEnable } from '@services/userService';

const UserAdminListPage = ({ pageOptions }) => {
    const translate = useTranslate();
    const location = useLocation();
    const navigate = useNavigate();
    const { pathname: pagePath } = useLocation();
    const search = location.search;
    const statusValue = translate.formatKeys(statusOptions, ['label']);
    const kind = pageOptions?.kind;
    const isMfaEnable = !!getIsMfaEnable();

    const { execute: executeReset } = useFetch(apiConfig.account.resetMfa, {  immediate: false });

    const handleResetMfa = (record) => {
        executeReset({
            data: {
                id: record.id,
            },
            onCompleted: (res) => {
                if (res?.result === true) {
                    showSuccessMessage('Reset MFA thành công');
                    mixinFuncs.getList();
                }
            },
            onError: (err) => {
                showErrorMessage('Reset MFA thất bại');
            },
        });
    };

    const { data, mixinFuncs, queryFilter, loading, pagination } = useListBase({
        apiConfig: {
            ...apiConfig.account,
            create: apiConfig.account.createAdmin,
            update: apiConfig.account.updateAdmin,
        },
        options: {
            pageSize: DEFAULT_TABLE_ITEM_SIZE,
            objectName: translate.formatMessage(pageOptions.objectName),
        },
        override: (funcs) => {
            funcs.mappingData = (response) => {
                if (response.result === true) {
                    return {
                        data: response.data.content,
                        total: response.data.totalElements,
                    };
                }
            };
            funcs.getCreateLink = () => {
                return `${pagePath}/create${search}`;
            };
            funcs.getItemDetailLink = (dataRow) => {
                return `${pagePath}/${dataRow.id}${search}`;
            };
            funcs.getList = () => {
                const params = mixinFuncs.prepareGetListParams(queryFilter);
                mixinFuncs.handleFetchList({ ...params, kind: kind });
            };
            funcs.additionalActionColumnButtons = () => ({
                resetMfa: (record) => {
                    const hasPerm = mixinFuncs.hasPermission([apiConfig.account.resetMfa.permissionCode]);
                    return (
                        <BaseTooltip title="Reset MFA">
                            <Button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleResetMfa(record);
                                }}
                                type="link"
                                style={{ padding: 0 }}
                                disabled={!hasPerm || record?.isMfa === false}
                            >
                                <ReloadOutlined />
                            </Button>
                        </BaseTooltip>
                    );
                },
                edit: (record) => {
                    const hasPerm = mixinFuncs.hasPermission([apiConfig.account.updateAdmin.permissionCode]);
                    return (
                        <BaseTooltip type="edit" objectName={translate.formatMessage(pageOptions.objectName)}>
                            <Button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(mixinFuncs.getItemDetailLink(record), {
                                        state: { action: 'edit', prevPath: location.pathname },
                                    });
                                }}
                                type="link"
                                style={{ padding: 0 }}
                                disabled={!hasPerm}
                            >
                                <EditOutlined />
                            </Button>
                        </BaseTooltip>
                    );
                },
                delete: (record) => {
                    const isDelete = record?.status === STATUS_DELETE;
                    const hasPerm = mixinFuncs.hasPermission([apiConfig.account.delete.permissionCode]);
                    return (
                        <BaseTooltip type="delete" objectName={translate.formatMessage(pageOptions.objectName)}>
                            <Button
                                type="link"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    mixinFuncs.showDeleteItemConfirm(record.id);
                                }}
                                disabled={!hasPerm || record?.isSuperAdmin || isDelete}
                                style={{ padding: 0 }}
                            >
                                <DeleteOutlined style={{ color: (!hasPerm || record?.isSuperAdmin || isDelete) ? '' : 'red' }}/>
                            </Button>
                        </BaseTooltip>
                    );
                },
            });
        },
    });
    const columns = [
        {
            title: '#',
            dataIndex: 'avatarPath',
            align: 'center',
            width: 100,
            render: (avatar) => {
                return (
                    <AvatarField
                        size="large"
                        icon={<UserOutlined />}
                        src={avatar ? `${AppConstants.contentRootUrl}${avatar}` : null}
                    />
                );
            },
        },
        { title: translate.formatMessage(commonMessage.fullName), dataIndex: 'fullName' },
        { title: translate.formatMessage(commonMessage.username), dataIndex: 'username', width: 200 },
        {
            title: translate.formatMessage(commonMessage.email),
            dataIndex: 'email',
            width: '220px',
        },
        { title: translate.formatMessage(commonMessage.phone), dataIndex: 'phone', width: 200 },
        mixinFuncs.renderStatusColumn({ width: 160 }),
        mixinFuncs.renderActionColumn(
            {
                resetMfa: isMfaEnable,
                edit: true,
                delete: true,
            },
            { width: 160 },
        ),
    ];

    const searchFields = [
        {
            key: 'fullName',
            placeholder: translate.formatMessage(commonMessage.fullName),
        },
        {
            key: 'phone',
            placeholder: translate.formatMessage(commonMessage.phone),
            type: FieldTypes.STRING,
            renderItem: () => <TextField placeholder={translate.formatMessage(commonMessage.phone)} />,
        },
        {
            key: 'status',
            placeholder: translate.formatMessage(commonMessage.status),
            type: FieldTypes.SELECT,
            options: statusValue,
            submitOnChanged: true,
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

export default UserAdminListPage;