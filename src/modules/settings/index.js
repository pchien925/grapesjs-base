import { settingGroups } from '@constants/masterData';
import useTranslate from '@hooks/useTranslate';
import { PageWrapper } from '@itz/react-cms-element';
import routes from '@routes';
import { Card, Tabs } from 'antd';
import React, { useState } from 'react';
import { defineMessages } from 'react-intl';
import GeneralSettingPage from './GeneralSetting';

const message = defineMessages({
    generalSetting: 'Cài đặt',
});

const SettingPage = () => {
    const translate = useTranslate();
    const [activeTab, setActiveTab] = useState(
        localStorage.getItem(routes.settingsPage.keyActiveTab)
            ? localStorage.getItem(routes.settingsPage.keyActiveTab)
            : settingGroups.GENERAL,
    );

    return (
        <PageWrapper routes={[{ breadcrumbName: translate.formatMessage(message.generalSetting) }]}>
            <Card className="card-form" bordered={false}>
                <Tabs
                    type="card"
                    onTabClick={(key) => {
                        setActiveTab(key);
                        localStorage.setItem(routes.settingsPage.keyActiveTab, key);
                    }}
                    activeKey={activeTab}
                    items={[
                        {
                            key: settingGroups.GENERAL,
                            label: translate.formatMessage(message.generalSetting),
                            children: activeTab == settingGroups.GENERAL && (
                                <GeneralSettingPage groupName={settingGroups.GENERAL} />
                            ),
                        },
                    ]}
                />
            </Card>
        </PageWrapper>
    );
};

export default SettingPage;
