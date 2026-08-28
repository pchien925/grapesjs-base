import { FileTextOutlined, SettingOutlined, UsergroupAddOutlined } from '@ant-design/icons';
import routes from '@routes';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import apiConfig from './apiConfig';

export const navMenuConfig = [
    {
        label: <FormattedMessage defaultMessage="Quản lý người dùng" />,
        key: 'user-management',
        icon: <UsergroupAddOutlined />,
        permission: [apiConfig.account.getList.permissionCode],
        children: [
            {
                label: <FormattedMessage defaultMessage="Quản trị viên" />,
                key: 'admin',
                path: routes.adminListPage.path,
                permission: [apiConfig.account.getList.permissionCode],
                isSuperAdmin: true,
            },
        ],
    },
    {
        label: <FormattedMessage defaultMessage="Quản lý trang" />,
        key: 'page-management',
        icon: <FileTextOutlined />,
        children: [
            {
                label: <FormattedMessage defaultMessage="Danh sách trang" />,
                key: 'pages',
                path: routes.pageListPage.path,
            },
            {
                label: <FormattedMessage defaultMessage="Danh sách section" />,
                key: 'sections',
                path: routes.sectionListPage.path,
            },
            {
                label: <FormattedMessage defaultMessage="Media" />,
                key: 'media',
                path: routes.mediaListPage.path,
            },
        ],
    },
    {
        label: <FormattedMessage defaultMessage="Quản lý hệ thống" />,
        key: 'system-management',
        icon: <SettingOutlined />,
        permission: [apiConfig.groupPermission.getGroupList.permissionCode, apiConfig.settings.getList.permissionCode],
        children: [
            {
                label: <FormattedMessage defaultMessage="Quyền" />,
                key: 'group-permission',
                path: routes.groupPermissionListPage.path,
                permission: [apiConfig.groupPermission.getGroupList.permissionCode],
                isSuperAdmin: true,
            },
            {
                label: <FormattedMessage defaultMessage="Cài đặt" />,
                key: 'settings',
                path: routes.settingsPage.path,
                permission: [apiConfig.settings.getList.permissionCode],
            },
        ],
    },
];
