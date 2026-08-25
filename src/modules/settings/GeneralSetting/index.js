import { EditOutlined } from '@ant-design/icons';
import { DEFAULT_TABLE_ITEM_SIZE } from '@constants';
import apiConfig from '@constants/apiConfig';
import { dataTypeSetting } from '@constants/masterData';
import useDisclosure from '@hooks/useDisclosure';
import useFetch from '@hooks/useFetch';
import useListBase from '@hooks/useListBase';
import useNotification from '@hooks/useNotification';
import useTranslate from '@hooks/useTranslate';
import { BaseTable } from '@itz/react-cms-element';
import { commonMessage } from '@locales/intl';
import { actions } from '@store/actions/app';
import { Button, Card, Empty, Modal, Switch } from 'antd';
import React, { useState } from 'react';
import { defineMessages, FormattedMessage } from 'react-intl';
import { useDispatch } from 'react-redux';
import EditGeneralModal from './EditGeneralModal';
import styles from './GeneralSetting.module.scss';

const messages = defineMessages({
    objectName: 'cài đặt',
    content: 'Nội dung',
    updateSuccess: 'Cập nhật {objectName} thành công',
});

const GeneralSettingPage = ({ groupName }) => {
    const translate = useTranslate();
    const notification = useNotification();
    const dispatch = useDispatch();
    const [openedGeneralModal, handlersGeneralModal] = useDisclosure(false);
    const [openedRichTextModal, handlersRichTextModal] = useDisclosure(false);
    const [richTextContent, setRichTextContent] = useState();
    const [detail, setDetail] = useState();

    const { execute: executeUpdate, loading: loadingUpdate } = useFetch(apiConfig.settings.update, {
        immediate: false,
    });
    const { execute: executeGetDataSetting } = useFetch(apiConfig.settings.getSettingsList, {
        immediate: false,
    });

    const refreshSettingSystem = () => {
        executeGetDataSetting({
            onCompleted: (response) => {
                if (response?.result === true) {
                    dispatch(actions.settingSystem(response?.data?.content));
                }
            },
        });
    };

    const { data, mixinFuncs, queryFilter, loading, pagination } = useListBase({
        apiConfig: apiConfig.settings,
        options: {
            pageSize: DEFAULT_TABLE_ITEM_SIZE,
            objectName: translate.formatMessage(messages.objectName),
        },
        override: (funcs) => {
            funcs.mappingData = (response) => {
                if (response.result === true) {
                    return {
                        data: response?.data?.content,
                        total: response?.data?.totalElements,
                    };
                }
            };
            funcs.getList = () => {
                const params = mixinFuncs.prepareGetListParams(queryFilter);
                mixinFuncs.handleFetchList({ ...params, groupName });
            };
            funcs.additionalActionColumnButtons = () => ({
                booleanSetting: (item) => {
                    const disabled = !mixinFuncs.hasPermission([apiConfig.settings.update?.permissionCode]);
                    const handleChangeSwitch = (checked) => {
                        executeUpdate({
                            data: {
                                ...item,
                                id: item.id,
                                isSystem: item.isSystem,
                                status: item.status,
                                valueData: checked,
                            },
                            onCompleted: (response) => {
                                if (response.result === true) {
                                    notification({
                                        message: translate.formatMessage(messages.updateSuccess, {
                                            objectName: translate.formatMessage(messages.objectName),
                                        }),
                                    });
                                    mixinFuncs.getList();
                                    refreshSettingSystem();
                                }
                            },
                            onError: (err) => {},
                        });
                    };

                    if (item?.dataType == dataTypeSetting.BOOLEAN) {
                        return (
                            <Switch
                                disabled={disabled}
                                onChange={handleChangeSwitch}
                                checked={item.valueData === 'true'}
                                size={'small'}
                            />
                        );
                    }
                },
                editSetting: (item) => {
                    const disabled = !mixinFuncs.hasPermission([apiConfig.settings.update?.permissionCode]);
                    if (item?.dataType != dataTypeSetting.BOOLEAN)
                        return (
                            <Button
                                type="link"
                                style={{ padding: 0 }}
                                disabled={disabled}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setDetail(item);
                                    handlersGeneralModal.open();
                                }}
                            >
                                <EditOutlined />
                            </Button>
                        );
                },
            });
        },
    });

    const columns = [
        {
            title: <FormattedMessage defaultMessage="Tên" />,
            dataIndex: 'keyName',
            width: 200,
        },
        {
            title: <FormattedMessage defaultMessage="Giá trị" />,
            dataIndex: 'valueData',
            align: 'left',
            render: (valueData, record) => {
                if (record.dataType == dataTypeSetting.RICHTEXT) {
                    return (
                        <span
                            className={styles.customDiv}
                            onClick={() => {
                                setRichTextContent(valueData);
                                handlersRichTextModal.open();
                            }}
                        >
                            {translate.formatMessage(messages.content)}
                        </span>
                    );
                }

                return <div className={styles.valueColumn}>{valueData}</div>;
            },
        },
        mixinFuncs.renderActionColumn(
            {
                booleanSetting: true,
                editSetting: true,
                delete: false,
            },
            { width: '120px' },
        ),
    ];

    return (
        <div>
            <Card styles={{ body: { paddingInline: '0px', paddingTop: '0px', paddingBottom: '0px' } }}>
                <BaseTable
                    scroll={{ x: null }}
                    onChange={mixinFuncs.changePagination}
                    columns={columns}
                    dataSource={data}
                    loading={loading}
                    pagination={pagination}
                    locale={{
                        emptyText: <Empty description={translate.formatMessage(commonMessage.noData)} />,
                    }}
                />
            </Card>
            <Modal
                open={openedRichTextModal}
                footer={null}
                onCancel={() => {
                    handlersRichTextModal.close();
                }}
            >
                <div dangerouslySetInnerHTML={{ __html: richTextContent }} />
            </Modal>
            {detail && (
                <EditGeneralModal
                    open={openedGeneralModal}
                    onCancel={() => handlersGeneralModal.close()}
                    data={detail || {}}
                    executeUpdate={executeUpdate}
                    loadingUpdate={loadingUpdate}
                    refreshList={mixinFuncs.getList}
                    refreshSettingSystem={refreshSettingSystem}
                    width={600}
                />
            )}
        </div>
    );
};

export default GeneralSettingPage;
