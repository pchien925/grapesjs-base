import useBasicForm from '@hooks/useBasicForm';
import useTranslate from '@hooks/useTranslate';
import { BaseForm, TextField } from '@itz/react-cms-element';
import { commonMessage } from '@locales/intl';
import { Card, Col, Row } from 'antd';
import React from 'react';

const PageCreateForm = (props) => {
    const translate = useTranslate();
    const { formId, actions, onSubmit, setIsChangedFormValues } = props;

    const { form, mixinFuncs, onValuesChange } = useBasicForm({
        onSubmit,
        setIsChangedFormValues,
    });

    return (
        <BaseForm id={formId} onFinish={mixinFuncs.handleSubmit} form={form} onValuesChange={onValuesChange}>
            <Card className="card-form" bordered={false}>
                <Row gutter={16}>
                    <Col span={12}>
                        <TextField
                            label={translate.formatMessage(commonMessage.pageName)}
                            name="name"
                            rules={[{ required: true }]}
                        />
                    </Col>
                    <Col span={12}>
                        <TextField
                            label={translate.formatMessage(commonMessage.slug)}
                            name="slug"
                            rules={[{ required: true }]}
                        />
                    </Col>
                </Row>
                <div className="footer-card-form">{actions}</div>
            </Card>
        </BaseForm>
    );
};

export default PageCreateForm;
