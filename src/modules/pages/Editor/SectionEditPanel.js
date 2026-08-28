import {
    AlignCenterOutlined,
    AlignLeftOutlined,
    AlignRightOutlined,
    BoldOutlined,
    ItalicOutlined,
    PictureOutlined,
    UnderlineOutlined,
} from '@ant-design/icons';
import MediaPickerModal from '@components/ImagePickerModal/MediaPickerModal';
import { BaseTooltip } from '@itz/react-cms-element';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { Button, ColorPicker, Empty, Input, InputNumber, Radio, Select, Typography } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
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

// Walks the selected element's own subtree (starting at the element itself,
// not just its children - so selecting a leaf like a single <h2> still shows
// a field for it) and turns every *leaf* element with real text into a
// field, splitting at the first nested tag instead of assuming a fixed set
// of "text tags": a <p> that only wraps a plain string becomes one text
// field, but a <p> built from two differently-styled <span>s becomes two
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

    if (section) {
        visit(section);
    }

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

// GrapesJS 0.22's default config has `avoidInlineStyle: true`, so `addStyle()`
// never writes a literal `style="..."` attribute - it writes a `#<id> {...}`
// rule into the CSS composer instead (see Component.setStyle/CssComposer.setIdRule).
// That rule only has any visual effect once the component's rendered element
// actually carries `id="<id>"`, and GrapesJS only (re)renders that attribute in
// reaction to a `change:attributes` event - which addStyle never fires. A
// section imported straight from HTML (no author-assigned id) therefore keeps
// its very first `addStyle()` call completely invisible: the rule gets created
// correctly, but nothing on the canvas ever matches it. Explicitly setting the
// id attribute forces GrapesJS to re-render it immediately.
const ensureStyleTarget = (component) => {
    if (!component.getAttributes().id) {
        component.addAttributes({ id: component.getId() });
    }
};

// Sections registered before `buildSectionContent` stopped auto-wrapping
// single-root content got saved with an extra, class-less, attribute-less
// <div> around the actual imported element (eg. <section class="navbar">,
// which sets its own opaque background). Pages that already placed one of
// those legacy-wrapped sections would have "NỀN SECTION" edit that invisible
// wrapper - painted *behind* the real background, so nothing visibly changed.
// Drilling down to the real element (skipping only empty pass-through divs)
// makes the field affect what's actually on screen for those pages too,
// without needing to delete and re-drag the section block.
const resolveBackgroundTarget = (section) => {
    let target = section;
    while (target.get('tagName') === 'div' && target.getClasses().length === 0) {
        const attrs = Object.keys(target.getAttributes()).filter((key) => key !== 'id');
        const children = target.components();
        if (attrs.length > 0 || children.length !== 1 || !children.at(0).get('tagName')) {
            break;
        }
        target = children.at(0);
    }
    return target;
};

// Each field reads its initial value from the GrapesJS component only once,
// on mount (`useState(() => ...)` / `defaultValue`). That's fine for edits
// made *through this panel*, but changes made directly on the canvas (RTE
// text editing, the built-in Style/Trait managers, etc.) mutate the model
// without React ever knowing, so the panel kept showing stale values until
// the user re-selected the section. Bumping a version counter whenever the
// component's style/attributes change - or its children reset, which is how
// GrapesJS's RTE writes edited text back to the model - lets callers remount
// the field so it re-reads fresh values, without turning every field's
// inputs into fully controlled components.
const useComponentVersion = (component) => {
    const [version, setVersion] = useState(0);

    useEffect(() => {
        if (!component) {
            return undefined;
        }
        const bump = () => setVersion((v) => v + 1);
        const children = component.components();
        component.on('change:style change:attributes', bump);
        children.on('add remove reset', bump);
        return () => {
            component.off('change:style change:attributes', bump);
            children.off('add remove reset', bump);
        };
    }, [component]);

    return version;
};

const BackgroundField = ({ section: rawSection }) => {
    const translate = useTranslate();
    const section = useMemo(() => resolveBackgroundTarget(rawSection), [rawSection]);
    const style = section.getStyle();
    const [color, setColor] = useState(() => {
        const own = style['background-color'] || style.background;
        if (own) {
            return own;
        }
        const el = section.getEl();
        return el ? getComputedStyleFor(el).backgroundColor : '';
    });
    const [image, setImage] = useState(() => {
        const extractUrl = (value) => {
            const match = (value || '').match(/url\((['"]?)(.*?)\1\)/);
            return match ? match[2] : '';
        };
        const own = extractUrl(style['background-image']);
        if (own) {
            return own;
        }
        // Sections imported from HTML often set their background-image via a CSS
        // class rule (eg. `.hero { background-image: url(...) }`) rather than an
        // inline style, so `style['background-image']` above is empty even though
        // the section visibly has one - without this fallback "Xóa ảnh" never shows
        // up and the image stays stuck on top of any background-color the user picks.
        const el = section.getEl();
        return el ? extractUrl(getComputedStyleFor(el).backgroundImage) : '';
    });
    const [pickerOpen, setPickerOpen] = useState(false);

    // GrapesJS writes style object keys into the CSS text as-is (no camelCase ->
    // kebab-case conversion, unlike React's `style` prop) - `backgroundColor`
    // produces the literal, invalid declaration `backgroundColor:#fff` in the
    // stylesheet, which the browser silently drops. Every key here must be the
    // real CSS property name.
    const applyColor = (hex) => {
        setColor(hex);
        ensureStyleTarget(section);
        // Some built-in blocks (eg. CTA) hard-code the shorthand `background` prop;
        // clear it so it can't fight with the longhand `background-color` we write here.
        section.addStyle({ background: '', 'background-color': hex });
    };

    const applyImage = (src) => {
        setImage(src);
        ensureStyleTarget(section);
        // `background-image: ''` would just delete the inline override rather than
        // clear it - if the image actually comes from the section's own CSS class
        // (see the `image` fallback above), that class rule would keep painting
        // over the background color. Writing an explicit `none` always wins.
        section.addStyle({
            'background-image': src ? `url(${src})` : 'none',
            'background-size': src ? 'cover' : '',
            'background-position': src ? 'center' : '',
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

// `font-weight` can be the keyword 'bold'/'normal' (inline styles authored by
// hand) or a numeric string (what the Font Weight <Select> below writes, and
// what the browser's computed style always resolves keywords to) - normalizing
// to numeric here means both sources agree on what "bold" means.
const normalizeFontWeight = (value) => {
    if (!value) return '400';
    if (value === 'bold') return '700';
    if (value === 'normal') return '400';
    return String(value);
};

const isBoldWeight = (value) => {
    const num = parseInt(normalizeFontWeight(value), 10);
    return !Number.isNaN(num) && num >= 600;
};

const FONT_WEIGHT_OPTIONS = [
    { value: '300', label: 'Light' },
    { value: '400', label: 'Regular' },
    { value: '500', label: 'Medium' },
    { value: '600', label: 'Semi Bold' },
    { value: '700', label: 'Bold' },
    { value: '800', label: 'Extra Bold' },
];

const FONT_SIZE_UNIT_OPTIONS = [
    { value: 'px', label: 'px' },
    { value: 'em', label: 'em' },
    { value: 'rem', label: 'rem' },
];

// Step/range make sense in px (whole numbers, 8-200) but not in em/rem, where
// authors work in fractional multiples of the base font size (eg. 1.5rem).
const FONT_SIZE_LIMITS = {
    px: { min: 8, max: 200, step: 1 },
    em: { min: 0.1, max: 20, step: 0.1 },
    rem: { min: 0.1, max: 20, step: 0.1 },
};

const parseFontSize = (value) => {
    const match = /^([\d.]+)(px|em|rem)$/.exec(String(value || '').trim());
    return match ? { value: parseFloat(match[1]), unit: match[2] } : { value: undefined, unit: 'px' };
};

const TextField = ({ component, tagName }) => {
    const translate = useTranslate();
    const style = component.getStyle();
    const el = component.getEl();

    const [align, setAlign] = useState(() => {
        const own = style['text-align'];
        if (own) {
            return own;
        }
        return el ? getComputedStyleFor(el).textAlign : 'left';
    });
    const [color, setColor] = useState(() => readComputedColor(component, 'color'));
    const [fontWeight, setFontWeight] = useState(() => {
        const own = style['font-weight'];
        return normalizeFontWeight(own || (el && getComputedStyleFor(el).fontWeight));
    });
    const [italic, setItalic] = useState(() => {
        const own = style['font-style'];
        return (own || (el && getComputedStyleFor(el).fontStyle)) === 'italic';
    });
    const [underline, setUnderline] = useState(() => {
        const own = style['text-decoration'];
        return (own || (el && getComputedStyleFor(el).textDecorationLine) || '').includes('underline');
    });
    const [fontSize, setFontSize] = useState(
        () => parseFontSize(style['font-size'] || (el && getComputedStyleFor(el).fontSize)).value,
    );
    const [fontSizeUnit, setFontSizeUnit] = useState(
        () => parseFontSize(style['font-size'] || (el && getComputedStyleFor(el).fontSize)).unit,
    );

    const applyAlign = (value) => {
        setAlign(value);
        ensureStyleTarget(component);
        component.addStyle({ 'text-align': value });
    };

    const applyColor = (hex) => {
        setColor(hex);
        ensureStyleTarget(component);
        component.addStyle({ color: hex });
    };

    const applyFontWeight = (value) => {
        setFontWeight(value);
        ensureStyleTarget(component);
        component.addStyle({ 'font-weight': value });
    };

    const toggleBold = () => applyFontWeight(isBoldWeight(fontWeight) ? '400' : '700');

    const toggleItalic = () => {
        const next = !italic;
        setItalic(next);
        ensureStyleTarget(component);
        component.addStyle({ 'font-style': next ? 'italic' : 'normal' });
    };

    const toggleUnderline = () => {
        const next = !underline;
        setUnderline(next);
        ensureStyleTarget(component);
        component.addStyle({ 'text-decoration': next ? 'underline' : 'none' });
    };

    const applyFontSize = (value, unit = fontSizeUnit) => {
        setFontSize(value);
        ensureStyleTarget(component);
        component.addStyle({ 'font-size': value ? `${value}${unit}` : '' });
    };

    const applyFontSizeUnit = (unit) => {
        setFontSizeUnit(unit);
        applyFontSize(fontSize, unit);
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
                <BaseTooltip title={translate.formatMessage(commonMessage.bold)}>
                    <Button
                        size="small"
                        type={isBoldWeight(fontWeight) ? 'primary' : 'default'}
                        icon={<BoldOutlined />}
                        onClick={toggleBold}
                    />
                </BaseTooltip>
                <BaseTooltip title={translate.formatMessage(commonMessage.italic)}>
                    <Button
                        size="small"
                        type={italic ? 'primary' : 'default'}
                        icon={<ItalicOutlined />}
                        onClick={toggleItalic}
                    />
                </BaseTooltip>
                <BaseTooltip title={translate.formatMessage(commonMessage.underline)}>
                    <Button
                        size="small"
                        type={underline ? 'primary' : 'default'}
                        icon={<UnderlineOutlined />}
                        onClick={toggleUnderline}
                    />
                </BaseTooltip>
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
            <div className={styles.row}>
                <InputNumber
                    size="small"
                    min={FONT_SIZE_LIMITS[fontSizeUnit].min}
                    max={FONT_SIZE_LIMITS[fontSizeUnit].max}
                    step={FONT_SIZE_LIMITS[fontSizeUnit].step}
                    value={fontSize}
                    onChange={(value) => applyFontSize(value)}
                    addonAfter={
                        <Select
                            size="small"
                            value={fontSizeUnit}
                            onChange={applyFontSizeUnit}
                            options={FONT_SIZE_UNIT_OPTIONS}
                            className={styles.fontSizeUnitSelect}
                            popupMatchSelectWidth={false}
                        />
                    }
                    className={styles.fontSizeInput}
                    title={translate.formatMessage(commonMessage.fontSize)}
                />
                <Select
                    size="small"
                    value={fontWeight}
                    onChange={applyFontWeight}
                    options={FONT_WEIGHT_OPTIONS}
                    className={styles.fontWeightSelect}
                    title={translate.formatMessage(commonMessage.fontWeight)}
                />
            </div>
        </div>
    );
};

const LinkField = ({ component }) => {
    const translate = useTranslate();
    // An <a> wrapping an element (eg. a linked/clickable <img>) has no text of
    // its own - `textContent` is always empty for it. Showing a text input in
    // that case is misleading (nothing was ever "left blank" by the author),
    // and worse: `component.components(...)` on blur *replaces* the anchor's
    // children outright, so blurring that always-empty field silently wiped
    // out the image inside. Only offer text editing when the link's content
    // really is text.
    const isMediaLink = hasElementChild(component);

    return (
        <div className={styles.field}>
            <Text strong className={styles.fieldLabel}>
                {translate.formatMessage(commonMessage.buttonOrLink)}
            </Text>
            {!isMediaLink && (
                <Input
                    defaultValue={component.getEl()?.textContent?.trim() || ''}
                    onBlur={(e) => component.components(escapeHtml(e.target.value))}
                    placeholder={translate.formatMessage(commonMessage.text)}
                />
            )}
            <Input
                defaultValue={component.getAttributes().href || ''}
                onBlur={(e) => component.addAttributes({ href: e.target.value })}
                placeholder="https://..."
                className={isMediaLink ? undefined : styles.rowGapTop}
            />
        </div>
    );
};

// Only the numeric px magnitude is editable here (not unit/percent), so a
// plain int parse is enough - anything non-numeric (eg. 'auto' or '') reads
// back as an empty field rather than 0, so the input doesn't lie about a size
// that was never actually set.
const parsePx = (value) => {
    const match = /^([\d.]+)px$/.exec(String(value || '').trim());
    return match ? parseFloat(match[1]) : undefined;
};

const ImageField = ({ component }) => {
    const translate = useTranslate();
    const style = component.getStyle();
    const el = component.getEl();
    const [src, setSrc] = useState(component.getAttributes().src || '');
    const [pickerOpen, setPickerOpen] = useState(false);
    const [width, setWidth] = useState(() => parsePx(style.width || (el && getComputedStyleFor(el).width)));
    const [height, setHeight] = useState(() => parsePx(style.height || (el && getComputedStyleFor(el).height)));
    const [borderRadius, setBorderRadius] = useState(
        () => parsePx(style['border-radius'] || (el && getComputedStyleFor(el).borderRadius)),
    );

    const applySrc = (value) => {
        setSrc(value);
        component.addAttributes({ src: value });
    };

    const applyWidth = (value) => {
        setWidth(value);
        ensureStyleTarget(component);
        component.addStyle({ width: value || value === 0 ? `${value}px` : '' });
    };

    const applyHeight = (value) => {
        setHeight(value);
        ensureStyleTarget(component);
        component.addStyle({ height: value || value === 0 ? `${value}px` : '' });
    };

    const applyBorderRadius = (value) => {
        setBorderRadius(value);
        ensureStyleTarget(component);
        component.addStyle({ 'border-radius': value || value === 0 ? `${value}px` : '' });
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
            <div className={`${styles.row} ${styles.rowGapTop}`}>
                <div className={styles.numberField}>
                    <Text className={styles.numberFieldLabel}>{translate.formatMessage(commonMessage.width)}</Text>
                    <InputNumber
                        size="small"
                        min={0}
                        value={width}
                        onChange={applyWidth}
                        addonAfter="px"
                        className={styles.numberInput}
                        title={translate.formatMessage(commonMessage.width)}
                    />
                </div>
                <div className={styles.numberField}>
                    <Text className={styles.numberFieldLabel}>{translate.formatMessage(commonMessage.height)}</Text>
                    <InputNumber
                        size="small"
                        min={0}
                        value={height}
                        onChange={applyHeight}
                        addonAfter="px"
                        className={styles.numberInput}
                        title={translate.formatMessage(commonMessage.height)}
                    />
                </div>
            </div>
            <div className={`${styles.row} ${styles.rowGapTop}`}>
                <div className={styles.numberField}>
                    <Text className={styles.numberFieldLabel}>{translate.formatMessage(commonMessage.borderRadius)}</Text>
                    <InputNumber
                        size="small"
                        min={0}
                        value={borderRadius}
                        onChange={applyBorderRadius}
                        addonAfter="px"
                        className={styles.numberInput}
                        title={translate.formatMessage(commonMessage.borderRadius)}
                    />
                </div>
            </div>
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

// Thin wrappers so each field remounts (and re-reads the model) when it
// changes from outside this panel, while keeping the field components above
// simple/uncontrolled. `key={version}` is what forces the remount.
const SyncedBackgroundField = ({ section }) => {
    const version = useComponentVersion(section);
    return <BackgroundField key={version} section={section} />;
};

const SyncedTextField = ({ component, tagName }) => {
    const version = useComponentVersion(component);
    return <TextField key={version} component={component} tagName={tagName} />;
};

const SyncedLinkField = ({ component }) => {
    const version = useComponentVersion(component);
    return <LinkField key={version} component={component} />;
};

const SyncedImageField = ({ component }) => {
    const version = useComponentVersion(component);
    return <ImageField key={version} component={component} />;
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
                <SyncedBackgroundField key={`${section.getId()}-bg`} section={section} />
                {fields.map((field) => {
                    if (field.type === 'text') {
                        return <SyncedTextField key={field.key} component={field.component} tagName={field.tagName} />;
                    }
                    if (field.type === 'link') {
                        return <SyncedLinkField key={field.key} component={field.component} />;
                    }
                    if (field.type === 'image') {
                        return <SyncedImageField key={field.key} component={field.component} />;
                    }
                    return null;
                })}
            </div>
        </div>
    );
};

export default SectionEditPanel;