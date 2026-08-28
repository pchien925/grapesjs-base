import { CloseCircleFilled, PlusOutlined } from '@ant-design/icons';
import useFormField from '@hooks/useFormField';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { Form } from 'antd';
import React, { useState } from 'react';

import buildMediaUrl from './buildMediaUrl';
import styles from './index.module.scss';
import MediaPickerModal from './MediaPickerModal';

// Form.Item field wrapping `MediaPickerModal` behind a click-to-open thumbnail
// trigger. `value`/`onChange` are always the final, ready-to-render URL - see
// `MediaPickerModal`.
const ImagePickerModal = ({
    name,
    label,
    value,
    onChange,
    required = false,
    formItemProps,
    valuePropName,
    accept = 'image/*',
    width = 120,
    height = 120,
    aspect = 1,
    isNoCrop = true,
    ...props
}) => {
    const translate = useTranslate();
    const { rules } = useFormField({ required, ...props });

    const [visible, setVisible] = useState(false);

    return (
        <Form.Item
            {...formItemProps}
            label={label}
            name={name}
            rules={rules}
            valuePropName={valuePropName || 'value'}
        >
            <div>
                <div className={styles.trigger} style={{ width, height }} onClick={() => setVisible(true)}>
                    {value ? (
                        <>
                            <img className={styles.preview} src={buildMediaUrl(value)} alt="" />
                            <div className={styles.overlay}>{translate.formatMessage(commonMessage.update)}</div>
                            <CloseCircleFilled
                                className={styles.removeIcon}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onChange?.(undefined);
                                }}
                            />
                        </>
                    ) : (
                        <>
                            <PlusOutlined />
                            <div>{translate.formatMessage(commonMessage.uploadMedia)}</div>
                        </>
                    )}
                </div>

                <MediaPickerModal
                    open={visible}
                    onCancel={() => setVisible(false)}
                    onSelect={(url) => {
                        onChange?.(url);
                        setVisible(false);
                    }}
                    accept={accept}
                    isNoCrop={isNoCrop}
                    aspect={aspect}
                />
            </div>
        </Form.Item>
    );
};

export default ImagePickerModal;
