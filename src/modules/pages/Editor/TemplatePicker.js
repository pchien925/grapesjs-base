import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button, Typography } from 'antd';
import React from 'react';
import { pageTemplates } from './templates';
import styles from './TemplatePicker.module.scss';

const { Title, Text } = Typography;

const TemplatePicker = ({ pageName, onSelect, onBack }) => (
    <div className={styles.wrapper}>
        {onBack && (
            <Button type="text" icon={<ArrowLeftOutlined />} className={styles.backButton} onClick={onBack}>
                Danh sách trang
            </Button>
        )}
        <div className={styles.header}>
            <Title level={3} style={{ margin: 0 }}>
                Chọn mẫu để bắt đầu{pageName ? ` — ${pageName}` : ''}
            </Title>
            <Text type="secondary">Bạn có thể chỉnh sửa toàn bộ nội dung sau khi chọn.</Text>
        </div>
        <div className={styles.grid}>
            {pageTemplates.map((template) => (
                <div key={template.id} className={styles.card}>
                    <div className={styles.preview} style={{ background: template.previewColor }}>
                        <span className={styles.previewIcon}>{template.icon}</span>
                    </div>
                    <div className={styles.cardBody}>
                        <Text strong className={styles.cardTitle}>
                            {template.name}
                        </Text>
                        <Text type="secondary" className={styles.cardDesc}>
                            {template.description}
                        </Text>
                        <Button block className={styles.selectButton} onClick={() => onSelect(template)}>
                            Dùng mẫu này
                        </Button>
                    </div>
                </div>
            ))}
            <div className={styles.card}>
                <div className={styles.preview} style={{ background: '#f5f5f5' }}>
                    <span className={styles.previewIcon}>＋</span>
                </div>
                <div className={styles.cardBody}>
                    <Text strong className={styles.cardTitle}>
                        Trang trắng
                    </Text>
                    <Text type="secondary" className={styles.cardDesc}>
                        Bắt đầu từ canvas trống.
                    </Text>
                    <Button block className={styles.selectButton} onClick={() => onSelect(null)}>
                        Bắt đầu
                    </Button>
                </div>
            </div>
        </div>
    </div>
);

export default TemplatePicker;
