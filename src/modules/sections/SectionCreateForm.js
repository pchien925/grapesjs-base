import useBasicForm from '@hooks/useBasicForm';
import useTranslate from '@hooks/useTranslate';
import { BaseForm, BooleanField, TextField } from '@itz/react-cms-element';
import { commonMessage } from '@locales/intl';
import { Card, Col, Row } from 'antd';
import React, { useEffect } from 'react';

// Shared by both create and edit (SectionCreateSavePage renders it for both `/sections/create`
// and `/sections/:id`) — only edits name/isLock, never section content (that's SectionBuilderEditor).
const SectionCreateForm = (props) => {
    const translate = useTranslate();
    const { formId, actions, dataDetail, isEditing, onSubmit, setIsChangedFormValues } = props;

    const { form, mixinFuncs, onValuesChange } = useBasicForm({
        onSubmit,
        setIsChangedFormValues,
    });

    useEffect(() => {
        if (!isEditing) {
            form.setFieldsValue({ isLock: false });
        }
    }, [isEditing]);

    useEffect(() => {
        form.setFieldsValue({ ...dataDetail });
    }, [dataDetail]);

    return (
        <BaseForm id={formId} onFinish={mixinFuncs.handleSubmit} form={form} onValuesChange={onValuesChange}>
            <Card className="card-form" bordered={false}>
                <Row gutter={16}>
                    <Col span={12}>
                        <TextField
                            label={translate.formatMessage(commonMessage.sectionName)}
                            name="name"
                            rules={[{ required: true }]}
                        />
                    </Col>
                    <Col span={12}>
                        <BooleanField
                            label={translate.formatMessage(commonMessage.lockSection)}
                            name="isLock"
                            formItemProps={{ label: ' ' }}
                            style={{ flexDirection: 'row-reverse', justifyContent: 'flex-end' }}
                        />
                    </Col>
                </Row>
                <div className="footer-card-form">{actions}</div>
            </Card>
        </BaseForm>
    );
};

export default SectionCreateForm;
