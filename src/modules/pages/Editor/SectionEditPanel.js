import { AlignCenterOutlined, AlignLeftOutlined, AlignRightOutlined, PictureOutlined } from '@ant-design/icons';
import MediaPickerModal from '@components/ImagePickerModal/MediaPickerModal';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { Button, ColorPicker, Empty, Input, Radio, Typography } from 'antd';
import React, { useMemo, useState } from 'react';
import styles from './SectionEditPanel.module.scss';

const { Text } = Typography;
const { TextArea } = Input;

const TAG_LABEL_KEYS = {
    h1: 'headingLarge',
    h2: 'heading',
    h3: 'headingSmall',
    h4: 'headingSmall',
    h5: 'headingSmall',
    h6: 'headingSmall',
    p: 'paragraph',
    blockquote: 'quote',
    li: 'listItem',
};

// Tags that are media, not text - never turned into a text field, and never
// descended into (an icon's inner <path> elements aren't "content" to edit).
const MEDIA_TAGS = new Set(['svg', 'video', 'iframe']);

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// A component has no element children when every child is a plain text run
// (GrapesJS gives text nodes no `tagName`) - that's what "leaf" means below.
const hasElementChild = (component) => component.components().some((child) => !!child.get('tagName'));

// Walks a section's whole subtree and turns every *leaf* element with real
// text into a field, splitting at the first nested tag instead of assuming a
// fixed set of "text tags": a <p> that only wraps a plain string becomes one
// text field, but a <p> built from two differently-styled <span>s becomes two
// fields (one per span) so each keeps its own color/style instead of being
// flattened into a single merged run. A stat number in a <div>/<span> is
// picked up the same way a <h2> would be - tag name only affects the field's
// label, never whether it's editable. Icon wrappers (svg, or a tag that's
// empty because its "icon" is a font glyph/pseudo-element) are skipped since
// they have no real text to show. This is generic on purpose: it has to work
// for both the built-in Hero/CTA/3-tính-năng blocks and arbitrary sections
// authored in SectionBuilderEditor.
const collectFields = (section) => {
    const fields = [];

    const visit = (component) => {
        const tagName = component.get('tagName');

        if (!tagName || MEDIA_TAGS.has(tagName)) {
            return;
        }

        if (tagName === 'img') {
            fields.push({ key: component.getId(), type: 'image', component });
            return;
        }

        if (tagName === 'a') {
            fields.push({ key: component.getId(), type: 'link', component });
            return;
        }

        if (hasElementChild(component)) {
            component.components().forEach(visit);
            return;
        }

        const text = component.getEl()?.textContent?.trim();
        if (text) {
            fields.push({ key: component.getId(), type: 'text', tagName, component });
        }
    };

    section?.components().forEach(visit);

    return fields;
};

// The canvas renders inside an iframe, so an element from `component.getEl()`
// belongs to the iframe's own document - its stylesheets (incl. the classes
// admin-authored sections rely on) are only loaded there, not in this app's
// document. Calling the parent window's `getComputedStyle` on that element
// resolves against the wrong stylesheet context and silently falls back to
// browser defaults (black text, transparent background), which is why the
// picker was showing black for text that renders gold on canvas. Computing
// the style through the element's own window fixes that.
const getComputedStyleFor = (el) => (el.ownerDocument?.defaultView || window).getComputedStyle(el);

// `getStyle()` only returns rules set directly on this component (inline style
// or its own CSS rule) - a color/background inherited from a shared class (eg.
// an admin-authored section using a stylesheet class instead of inline style)
// wouldn't show up there, so the picker would default to black/white instead
// of what's actually rendered. Falling back to the live computed style keeps
// the picker's initial value honest regardless of how the color got applied.
const readComputedColor = (component, cssProp) => {
    const own = component.getStyle()[cssProp];
    if (own) {
        return own;
    }
    const el = component.getEl();
    return el ? getComputedStyleFor(el)[cssProp] : '';
};

const BackgroundField = ({ section }) => {
    const translate = useTranslate();
    const style = section.getStyle();
    const [color, setColor] = useState(() => {
        const own = style.backgroundColor || style.background;
        if (own) {
            return own;
        }
        const el = section.getEl();
        return el ? getComputedStyleFor(el).backgroundColor : '';
    });
    const [image, setImage] = useState(() => {
        const match = (style.backgroundImage || '').match(/url\((['"]?)(.*?)\1\)/);
        return match ? match[2] : '';
    });
    const [pickerOpen, setPickerOpen] = useState(false);

    const applyColor = (hex) => {
        setColor(hex);
        // Some built-in blocks (eg. CTA) hard-code the shorthand `background` prop;
        // clear it so it can't fight with the longhand `backgroundColor` we write here.
        section.addStyle({ background: '', backgroundColor: hex });
    };

    const applyImage = (src) => {
        setImage(src);
        section.addStyle({
            backgroundImage: src ? `url(${src})` : '',
            backgroundSize: src ? 'cover' : '',
            backgroundPosition: src ? 'center' : '',
        });
    };

    return (
        <div className={styles.field}>
            <Text strong className={styles.fieldLabel}>
                {translate.formatMessage(commonMessage.sectionBackground)}
            </Text>
            <div className={styles.row}>
                <ColorPicker value={color || '#ffffff'} onChangeComplete={(c) => applyColor(c.toHexString())} />
                <Button size="small" onClick={() => applyColor('')}>
                    {translate.formatMessage(commonMessage.resetColor)}
                </Button>
            </div>
            <div className={styles.row}>
                <Button size="small" icon={<PictureOutlined />} onClick={() => setPickerOpen(true)}>
                    {translate.formatMessage(commonMessage.changeImage)}
                </Button>
                {image && (
                    <Button size="small" onClick={() => applyImage('')}>
                        {translate.formatMessage(commonMessage.removeImage)}
                    </Button>
                )}
            </div>
            <MediaPickerModal
                open={pickerOpen}
                onCancel={() => setPickerOpen(false)}
                onSelect={(url) => {
                    applyImage(url);
                    setPickerOpen(false);
                }}
            />
        </div>
    );
};

const TextField = ({ component, tagName }) => {
    const translate = useTranslate();
    const style = component.getStyle();
    const [align, setAlign] = useState(() => {
        const own = style.textAlign;
        if (own) {
            return own;
        }
        const el = component.getEl();
        return el ? getComputedStyleFor(el).textAlign : 'left';
    });
    const [color, setColor] = useState(() => readComputedColor(component, 'color'));

    const applyAlign = (value) => {
        setAlign(value);
        component.addStyle({ textAlign: value });
    };

    const applyColor = (hex) => {
        setColor(hex);
        component.addStyle({ color: hex });
    };

    const labelKey = TAG_LABEL_KEYS[tagName];

    return (
        <div className={styles.field}>
            <Text strong className={styles.fieldLabel}>
                {labelKey ? translate.formatMessage(commonMessage[labelKey]) : translate.formatMessage(commonMessage.text)}
            </Text>
            <TextArea
                autoSize
                defaultValue={component.getEl()?.textContent?.trim() || ''}
                onBlur={(e) => component.components(escapeHtml(e.target.value))}
            />
            <div className={styles.row}>
                <ColorPicker value={color || '#000000'} onChangeComplete={(c) => applyColor(c.toHexString())} />
                <Radio.Group size="small" value={align} onChange={(e) => applyAlign(e.target.value)}>
                    <Radio.Button value="left">
                        <AlignLeftOutlined />
                    </Radio.Button>
                    <Radio.Button value="center">
                        <AlignCenterOutlined />
                    </Radio.Button>
                    <Radio.Button value="right">
                        <AlignRightOutlined />
                    </Radio.Button>
                </Radio.Group>
            </div>
        </div>
    );
};

const LinkField = ({ component }) => {
    const translate = useTranslate();

    return (
        <div className={styles.field}>
            <Text strong className={styles.fieldLabel}>
                {translate.formatMessage(commonMessage.buttonOrLink)}
            </Text>
            <Input
                defaultValue={component.getEl()?.textContent?.trim() || ''}
                onBlur={(e) => component.components(escapeHtml(e.target.value))}
                placeholder={translate.formatMessage(commonMessage.text)}
            />
            <Input
                defaultValue={component.getAttributes().href || ''}
                onBlur={(e) => component.addAttributes({ href: e.target.value })}
                placeholder="https://..."
                className={styles.rowGapTop}
            />
        </div>
    );
};

const ImageField = ({ component }) => {
    const translate = useTranslate();
    const [src, setSrc] = useState(component.getAttributes().src || '');
    const [pickerOpen, setPickerOpen] = useState(false);

    const applySrc = (value) => {
        setSrc(value);
        component.addAttributes({ src: value });
    };

    return (
        <div className={styles.field}>
            <Text strong className={styles.fieldLabel}>
                {translate.formatMessage(commonMessage.image)}
            </Text>
            {src && <img src={src} alt="" className={styles.imagePreview} />}
            <Button
                size="small"
                icon={<PictureOutlined />}
                onClick={() => setPickerOpen(true)}
                className={styles.rowGapTop}
            >
                {translate.formatMessage(commonMessage.changeImage)}
            </Button>
            <MediaPickerModal
                open={pickerOpen}
                onCancel={() => setPickerOpen(false)}
                onSelect={(url) => {
                    applySrc(url);
                    setPickerOpen(false);
                }}
            />
        </div>
    );
};

const SectionEditPanel = ({ editor, section }) => {
    const translate = useTranslate();
    const fields = useMemo(() => collectFields(section), [section]);

    if (!editor || !section) {
        return (
            <div className={styles.panel}>
                <div className={styles.header}>
                    <Text strong>{translate.formatMessage(commonMessage.editSection)}</Text>
                </div>
                <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={translate.formatMessage(commonMessage.selectSectionToEdit)}
                    className={styles.empty}
                />
            </div>
        );
    }

    if (section.get('locked')) {
        return (
            <div className={styles.panel}>
                <div className={styles.header}>
                    <Text strong ellipsis>
                        {section.getName()}
                    </Text>
                </div>
                <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={translate.formatMessage(commonMessage.sectionLocked, {
                        name: section.getName(),
                    })}
                    className={styles.empty}
                />
            </div>
        );
    }

    return (
        <div className={styles.panel}>
            <div className={styles.header}>
                <Text strong ellipsis>
                    {section.getName()}
                </Text>
            </div>
            <div className={styles.list}>
                <BackgroundField key={`${section.getId()}-bg`} section={section} />
                {fields.map((field) => {
                    if (field.type === 'text') {
                        return <TextField key={field.key} component={field.component} tagName={field.tagName} />;
                    }
                    if (field.type === 'link') {
                        return <LinkField key={field.key} component={field.component} />;
                    }
                    if (field.type === 'image') {
                        return <ImageField key={field.key} component={field.component} />;
                    }
                    return null;
                })}
            </div>
        </div>
    );
};

export default SectionEditPanel;
