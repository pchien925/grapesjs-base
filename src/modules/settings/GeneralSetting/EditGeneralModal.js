import { AppConstants } from '@constants';
import apiConfig from '@constants/apiConfig';
import { dataTypeSetting } from '@constants/masterData';
import useBasicForm from '@hooks/useBasicForm';
import useFetch from '@hooks/useFetch';
import useNotification from '@hooks/useNotification';
import useTranslate from '@hooks/useTranslate';
import { BaseForm, NumericField, RichTextField, SelectField, TextField } from '@itz/react-cms-element';
import { Button, Col, Modal, Row } from 'antd';
import React, { useEffect, useState } from 'react';
import { defineMessages, FormattedMessage } from 'react-intl';

const messages = defineMessages({
    objectName: 'cài đặt',
    update: 'Cập nhật',
    updateSuccess: 'Cập nhật {objectName} thành công',
});

const EditGeneralModal = ({
    open,
    onCancel,
    data,
    executeUpdate,
    loadingUpdate,
    refreshList,
    refreshSettingSystem,
    ...props
}) => {
    const [isChanged, setChange] = useState(false);
    const { form, onValuesChange } = useBasicForm({ setIsChangedFormValues: setChange });
    const notification = useNotification();
    const translate = useTranslate();
    const { execute: executeUploadImage } = useFetch(apiConfig.file.image, { immediate: false });

    const updateSetting = async (values) => {
        await executeUpdate({
            data: {
                id: data.id,
                isSystem: data.isSystem,
                status: data.status,
                valueData: data.dataType === dataTypeSetting.SELECT ? values?.valueData?.join(',') : values?.valueData,
                groupName: data.groupName,
                keyName: data.keyName,
                dataType: data.dataType,
                option: data.option,
                description: data.description,
            },
            onCompleted: (response) => {
                if (response.result === true) {
                    onCancel();
                    notification({
                        message: translate.formatMessage(messages.updateSuccess, {
                            objectName: translate.formatMessage(messages.objectName),
                        }),
                    });
                    refreshList();
                    refreshSettingSystem();
                    setChange(false);
                }
            },
            onError: (err) => {},
        });
    };

    useEffect(() => {
        form.setFieldsValue({
            ...data,
            valueData: data.dataType === dataTypeSetting.SELECT ? data.valueData?.split(',') : data.valueData,
        });
    }, [data]);

    const renderField = () => {
        const dataType = data.dataType;
        if (dataType == dataTypeSetting.INT || dataType == dataTypeSetting.DOUBLE) {
            return (
                <Col span={24}>
                    <NumericField label={<FormattedMessage defaultMessage="Nội dung" />} name="valueData" min={0} />
                </Col>
            );
        } else if (dataType == dataTypeSetting.RICHTEXT) {
            return (
                <Col span={24}>
                    <RichTextField
                        style={{ height: 500, marginBottom: 70 }}
                        label={<FormattedMessage defaultMessage="Nội dung" />}
                        name="valueData"
                        contentRootUrl={AppConstants.contentRootUrl}
                        executeUploadImage={executeUploadImage}
                    />
                </Col>
            );
        } else if (dataType == dataTypeSetting.SELECT) {
            const option = typeof data?.option !== 'string' ? data?.option : JSON.parse(data?.option);
            return (
                <Col span={24}>
                    <SelectField
                        label={<FormattedMessage defaultMessage="Nội dung" />}
                        name="valueData"
                        options={option}
                        required
                        mode={'multiple'}
                    />
                </Col>
            );
        } else {
            return (
                <Col span={24}>
                    <TextField label={<FormattedMessage defaultMessage="Nội dung" />} name="valueData" />
                </Col>
            );
        }
    };

    const onCancelModal = () => {
        onCancel();
        setChange(false);
    };

    return (
        <Modal maskClosable={false} open={open} onCancel={onCancelModal} footer={null} title={data?.keyName} {...props}>
            <BaseForm form={form} onFinish={updateSetting} onValuesChange={onValuesChange} size="100%">
                <Row gutter={16}>{renderField()}</Row>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button key="submit" type="primary" htmlType="submit" disabled={!isChanged || loadingUpdate}>
                        {translate.formatMessage(messages.update)}
                    </Button>
                </div>
            </BaseForm>
        </Modal>
    );
};

export default EditGeneralModal;
