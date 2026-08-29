import { PictureOutlined } from '@ant-design/icons';
import MediaPickerModal from '@components/ImagePickerModal/MediaPickerModal';
import { MEDIA_KIND_IMAGE } from '@constants';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { Button, ColorPicker, Select, Typography } from 'antd';
import React, { useState } from 'react';
// Shares SectionEditPanel's layout classes (list/field/row/...) so page-level
// settings look identical to section fields instead of a separate visual
// language. Rendered as the body of a collapsible panel in SectionOutline, so
// it has no panel/header chrome of its own.
import styles from './SectionEditPanel.module.scss';

const { Text } = Typography;

const FONT_OPTIONS = [
    { value: '', label: 'Mặc định (theo trình duyệt)' },
    { value: 'Arial, Helvetica, sans-serif', label: 'Arial' },
    { value: '"Times New Roman", Times, serif', label: 'Times New Roman' },
    { value: 'Georgia, serif', label: 'Georgia' },
    { value: '"Courier New", Courier, monospace', label: 'Courier New' },
    { value: 'Verdana, Geneva, sans-serif', label: 'Verdana' },
    { value: 'Tahoma, Geneva, sans-serif', label: 'Tahoma' },
    { value: '"Trebuchet MS", Helvetica, sans-serif', label: 'Trebuchet MS' },
    { value: '"Segoe UI", Roboto, sans-serif', label: 'Segoe UI' },
    { value: 'Roboto, "Segoe UI", sans-serif', label: 'Roboto' },
    { value: '"Be Vietnam Pro", "Segoe UI", sans-serif', label: 'Be Vietnam Pro' },
    { value: 'Inter, "Segoe UI", sans-serif', label: 'Inter' },
];

// Same guard SectionEditPanel uses for arbitrary components: `addStyle()`
// writes a `#<id> {...}` rule, which only has any visual effect once the
// rendered element actually carries that id. The wrapper is given
// `id="wrapper"` by default, but this stays defensive in case a project was
// loaded with that default overridden.
const ensureStyleTarget = (component) => {
    if (!component.getAttributes().id) {
        component.addAttributes({ id: component.getId() });
    }
};

const extractUrl = (value) => {
    const match = (value || '').match(/url\((['"]?)(.*?)\1\)/);
    return match ? match[2] : '';
};

// Global font/background for the whole page. Rather than a dedicated API
// field, this is stored as a CSS rule on the GrapesJS wrapper component, so
// it round-trips through the existing projectData autosave/publish flow with
// no backend change - every section dropped into the page inherits it like
// any other CSS-inherited property.
const PageSettingsPanel = ({ editor }) => {
    const translate = useTranslate();
    const wrapper = editor.getWrapper();
    const style = wrapper.getStyle();

    const [font, setFont] = useState(style['font-family'] || '');
    const [color, setColor] = useState(style['background-color'] || '');
    const [image, setImage] = useState(extractUrl(style['background-image']));
    // 'single' = one image scaled to cover the whole page; 'repeat' = the image
    // tiled at its natural size. Read from the existing CSS so a page saved
    // before this option existed (always cover/no-repeat) still shows 'single'.
    const [repeatMode, setRepeatMode] = useState(style['background-repeat'] === 'repeat' ? 'repeat' : 'single');
    const [pickerOpen, setPickerOpen] = useState(false);

    const applyFont = (value) => {
        setFont(value);
        ensureStyleTarget(wrapper);
        wrapper.addStyle({ 'font-family': value || '' });
        // `font-family` is inherited, but any section/component that declares
        // its own font-family directly on itself (very common in pasted/
        // imported HTML, eg. `.hero { font-family: ... }`) always wins over an
        // inherited value, no matter how strong the ancestor rule is -
        // inheritance never gets to "fight" a rule that targets the element
        // itself. So the wrapper's own rule above only covers text that has no
        // closer explicit font-family. To truly force the page font, target
        // every descendant directly with `!important`, which - unlike
        // inheritance - does out-rank a normal (non-!important) author rule
        // regardless of its specificity or origin.
        const id = wrapper.getId();
        editor.Css.setRule(`#${id} *`, value ? { 'font-family': `${value} !important` } : {});
    };

    const applyColor = (hex) => {
        setColor(hex);
        ensureStyleTarget(wrapper);
        wrapper.addStyle({ background: '', 'background-color': hex });
    };

    const backgroundImageStyle = (src, mode) => ({
        'background-image': src ? `url(${src})` : 'none',
        'background-size': src ? (mode === 'repeat' ? 'auto' : 'cover') : '',
        'background-repeat': src ? (mode === 'repeat' ? 'repeat' : 'no-repeat') : '',
        'background-position': src ? (mode === 'repeat' ? '0 0' : 'center') : '',
    });

    const applyImage = (src) => {
        setImage(src);
        ensureStyleTarget(wrapper);
        wrapper.addStyle(backgroundImageStyle(src, repeatMode));
    };

    const applyRepeatMode = (mode) => {
        setRepeatMode(mode);
        if (!image) {
            return;
        }
        ensureStyleTarget(wrapper);
        wrapper.addStyle(backgroundImageStyle(image, mode));
    };

    return (
        <div className={styles.list}>
            <div className={styles.field}>
                <Text strong className={styles.fieldLabel}>
                    {translate.formatMessage(commonMessage.pageFont)}
                </Text>
                <Select value={font} options={FONT_OPTIONS} onChange={applyFont} style={{ width: '100%' }} />
            </div>
            <div className={styles.field}>
                <Text strong className={styles.fieldLabel}>
                    {translate.formatMessage(commonMessage.pageBackground)}
                </Text>
                <div className={styles.row}>
                    <ColorPicker value={color || '#ffffff'} onChangeComplete={(c) => applyColor(c.toHexString())} />
                    <Button size="small" onClick={() => applyColor('')}>
                        {translate.formatMessage(commonMessage.resetColor)}
                    </Button>
                </div>
            </div>
            <div className={styles.field}>
                <Text strong className={styles.fieldLabel}>
                    {translate.formatMessage(commonMessage.pageBackgroundImage)}
                </Text>
                {image && <img src={image} alt="" className={styles.imagePreview} />}
                <div className={`${styles.row} ${image ? styles.rowGapTop : ''}`}>
                    <Button size="small" icon={<PictureOutlined />} onClick={() => setPickerOpen(true)}>
                        {translate.formatMessage(commonMessage.changeImage)}
                    </Button>
                    {image && (
                        <Button size="small" onClick={() => applyImage('')}>
                            {translate.formatMessage(commonMessage.removeImage)}
                        </Button>
                    )}
                </div>
                <div className={`${styles.numberField} ${styles.rowGapTop}`}>
                    <Text className={styles.numberFieldLabel}>
                        {translate.formatMessage(commonMessage.backgroundImageMode)}
                    </Text>
                    <Select
                        size="small"
                        value={repeatMode}
                        onChange={applyRepeatMode}
                        options={[
                            { value: 'single', label: translate.formatMessage(commonMessage.backgroundImageModeSingle) },
                            { value: 'repeat', label: translate.formatMessage(commonMessage.backgroundImageModeRepeat) },
                        ]}
                        title={translate.formatMessage(commonMessage.backgroundImageMode)}
                    />
                </div>
            </div>
            <MediaPickerModal
                open={pickerOpen}
                kind={MEDIA_KIND_IMAGE}
                onCancel={() => setPickerOpen(false)}
                onSelect={(url) => {
                    applyImage(url);
                    setPickerOpen(false);
                }}
            />
        </div>
    );
};

export default PageSettingsPanel;
