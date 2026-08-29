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
import { MEDIA_KIND_ICON, MEDIA_KIND_IMAGE } from '@constants';
import apiConfig from '@constants/apiConfig';
import useFetch from '@hooks/useFetch';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { Button, ColorPicker, Empty, Input, InputNumber, Radio, Select, Spin, Tabs, Typography } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import { applyCustomSvg } from './icons';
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
// 'svg' is handled separately below (as its own 'icon' field) before this
// set is consulted, so it never actually reaches this check.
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
// A link's own subtree is never visited by `visit` below (it always stops at
// the <a>), so a logo-style `<a><img/></a>` would otherwise have no way to
// change the picture itself - only the anchor's href/box styling. Finding the
// first <img> anywhere inside lets LinkField offer an inline "Đổi ảnh"
// alongside the link fields, instead of silently dropping that capability.
const findFirstImage = (component) => {
    if (component.get('tagName') === 'img') {
        return component;
    }
    let found = null;
    component.components().forEach((child) => {
        found = found || findFirstImage(child);
    });
    return found;
};

// Same idea as `findFirstImage` above, but for a nested <svg> - lets a button
// like `<a><span>Mua ngay</span><svg>...</svg></a>` offer an "Icon" tab to
// edit the arrow/leading icon that's part of the button, alongside its
// existing Button/Text tabs.
const findFirstIcon = (component) => {
    if (component.get('tagName') === 'svg') {
        return component;
    }
    let found = null;
    component.components().forEach((child) => {
        found = found || findFirstIcon(child);
    });
    return found;
};

// A "counted" stat (eg. "300K+") authored the standard CSS way (see
// stats-bar.html) has no real text at all - the number is drawn entirely by
// a `::before` rule's `content: counter(...)`, fed by a `@keyframes`
// animation - so there's nothing for the leaf text-field check below to find
// and no way to select/edit it. A `requestAnimationFrame`-driven smooth
// count-up was tried here and dropped again (see git history) - GrapesJS's
// `render()` re-invokes a component's script on every re-render, not just
// the first mount, and getting a script-driven animation to survive that
// without racing itself added a lot of machinery for what turned out not to
// be worth it. What's left is the minimum needed to make the number
// selectable and editable at all: read the prefix/number/suffix the CSS
// would have shown once, on first selection, and write it in as the
// element's *real* text - content: none retires the old `::before` so it
// can't paint a second, frozen number behind the new one; dropping
// `animation` from the base rule stops it uselessly animating a custom
// property nothing reads anymore. From that point on it's just an ordinary
// text leaf, edited the same way as any other.
const CSS_COUNTER_CONTENT = /^(?:"([^"]*)"\s*)?counter\(([\w-]+)\)(?:\s*"([^"]*)")?$/;
const CSS_COUNTER_RESET = /^([\w-]+)\s+var\((--[\w-]+)\)$/;

// Reads the legacy CSS-only pattern's declared `::before` content/
// counter-reset off the matching CssRule model (not the computed style,
// which would report `counter(...)` literally rather than resolving it) -
// matching by `selectorsAdd` text and `el.matches()` instead of walking
// component classes keeps this independent of whatever naming convention a
// given import used.
const findLegacyCssCounter = (component, editor) => {
    const el = component.getEl();
    if (!el || !editor) {
        return null;
    }
    const win = el.ownerDocument?.defaultView || window;
    const contentMatch = CSS_COUNTER_CONTENT.exec(win.getComputedStyle(el, '::before').content.trim());
    if (!contentMatch) {
        return null;
    }
    const [, prefix = '', counterName, suffix = ''] = contentMatch;

    const rules = editor.Css.getAll();
    const findBySelector = (test) =>
        rules.find((r) => {
            const sel = r.get('selectorsAdd') || '';
            try {
                return test(sel) && el.matches(sel.replace(/::?before$/, ''));
            } catch {
                return false;
            }
        });
    const beforeRule = findBySelector((sel) => /::?before$/.test(sel));
    if (!beforeRule) {
        return null;
    }
    const baseRule = findBySelector((sel) => !/::?before$/.test(sel));

    const resetMatch = CSS_COUNTER_RESET.exec((beforeRule.getStyle()['counter-reset'] || '').trim());
    if (!resetMatch || resetMatch[1] !== counterName) {
        return null;
    }
    const customProp = resetMatch[2];

    const animationName = win.getComputedStyle(el).animationName;
    if (!animationName || animationName === 'none') {
        return null;
    }
    const toRule = rules.find(
        (r) => r.get('atRuleType') === 'keyframes' && r.get('mediaText') === animationName && ['to', '100%'].includes(r.get('selectorsAdd')),
    );
    const targetValue = toRule && parseFloat(toRule.getStyle()[customProp]);
    if (!toRule || Number.isNaN(targetValue)) {
        return null;
    }

    return { prefix, suffix, targetValue, beforeRule, baseRule };
};

// One-time: writes the number in as real text (so it becomes an ordinary
// text leaf from here on - see the leaf branch below) and retires the CSS
// that used to draw it.
const migrateLegacyCssCounter = (component, legacy) => {
    const { prefix, suffix, targetValue, beforeRule, baseRule } = legacy;
    component.components(escapeHtml(`${prefix}${targetValue}${suffix}`));
    beforeRule.setStyle({ content: 'none' });
    if (baseRule) {
        const style = { ...baseRule.getStyle() };
        delete style.animation;
        baseRule.setStyle(style);
    }
};

// Only looks at the selected component itself - it never descends into
// children anymore. Selecting a block focuses editing on that block alone:
// a container just gets the generic basic controls (see the 'block' type
// below), not a field for every nested text/image/button. A button/link
// keeps its own multi-tab UI (Button/Text/Icon) since that's read straight
// off the `<a>` itself, not assembled by walking its descendants.
const collectFields = (section, editor) => {
    if (!section) {
        return [];
    }

    const tagName = section.get('tagName');

    if (!tagName) {
        return [];
    }

    if (tagName === 'iframe') {
        return [{ key: section.getId(), type: 'iframe', component: section }];
    }

    if (tagName === 'svg') {
        return [{ key: section.getId(), type: 'icon', component: section }];
    }

    if (MEDIA_TAGS.has(tagName)) {
        return [];
    }

    if (tagName === 'img') {
        return [{ key: section.getId(), type: 'image', component: section }];
    }

    if (tagName === 'a') {
        return [
            {
                key: section.getId(),
                type: 'link',
                component: section,
                imageComponent: findFirstImage(section),
                iconComponent: findFirstIcon(section),
            },
        ];
    }

    if (hasElementChild(section)) {
        return [{ key: section.getId(), type: 'block', component: section }];
    }

    // A CSS-drawn counter (see the comment above `findLegacyCssCounter`)
    // has no real text yet, so it has to be migrated *before* the text
    // check below can find anything - after that one-time rewrite it's
    // just an ordinary text leaf.
    let text = section.getEl()?.textContent?.trim();
    if (!text) {
        const legacy = findLegacyCssCounter(section, editor);
        if (legacy) {
            migrateLegacyCssCounter(section, legacy);
            text = section.getEl()?.textContent?.trim();
        }
    }
    if (text) {
        return [{ key: section.getId(), type: 'text', tagName, component: section }];
    }

    return [];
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

// Many of the page builder's row-style containers (see `pb-row` in
// templates.js) lay their children out with `display:flex`/`grid`, not as
// inline content - `text-align` only ever moves inline/inline-block content,
// so it silently does nothing to eg. a flex row of stat cards. The
// horizontal counterpart there is `justify-content`. Rather than sniffing
// the container's own `display` (unreliable - it can come from a class rule
// this component's own `getStyle()`/computed style don't cleanly separate
// from layout the browser derives some other way), both properties are just
// always written together: whichever one the container's actual layout mode
// doesn't use has no effect at all, so this covers plain block, flex and
// grid containers alike with a single control.
const JUSTIFY_CONTENT_BY_ALIGN = { left: 'flex-start', center: 'center', right: 'flex-end' };
const ALIGN_BY_JUSTIFY_CONTENT = {
    'flex-start': 'left',
    start: 'left',
    left: 'left',
    center: 'center',
    'flex-end': 'right',
    end: 'right',
    right: 'right',
};

// Shown for any selected container (a block with real element children) -
// only basic, block-level controls, not a breakdown of its nested content.
// To edit a specific piece inside (a heading, a button, an image, ...) the
// user selects that element directly on the canvas instead.
const BlockField = ({ component }) => {
    const translate = useTranslate();
    const style = component.getStyle();
    const el = component.getEl();

    const [align, setAlign] = useState(() => {
        const ownJustify = style['justify-content'];
        const computedJustify = ownJustify || (el && getComputedStyleFor(el).justifyContent);
        if (computedJustify && ALIGN_BY_JUSTIFY_CONTENT[computedJustify]) {
            return ALIGN_BY_JUSTIFY_CONTENT[computedJustify];
        }
        const ownAlign = style['text-align'];
        if (ownAlign) {
            return ownAlign;
        }
        return el ? getComputedStyleFor(el).textAlign : 'left';
    });
    const [color, setColor] = useState(() => readComputedColor(component, 'color'));

    const applyAlign = (value) => {
        setAlign(value);
        ensureStyleTarget(component);
        component.addStyle({ 'text-align': value, 'justify-content': JUSTIFY_CONTENT_BY_ALIGN[value] });
    };

    const applyColor = (hex) => {
        setColor(hex);
        ensureStyleTarget(component);
        component.addStyle({ color: hex });
    };

    return (
        <div className={styles.field}>
            <Text strong className={styles.fieldLabel}>
                {translate.formatMessage(commonMessage.blockStyle)}
            </Text>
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

// Maps a page/auto-complete result row (same {id, name, slug, ...} shape the
// page list table uses) to a Select option. The option value is the
// slug-based path so picking a page writes a ready-to-use internal href,
// while the label keeps the page name visible for disambiguation.
const mapPageOptions = (items) =>
    (items || []).map((item) => ({
        value: `${item.slug}`,
        label: `${item.name} (${item.slug})`,
    }));

// Number field with a visible label, used throughout the button style tab
// (mirrors the pattern ImageField uses for width/height/border-radius).
const LabeledNumberField = ({ label, value, onChange }) => (
    <div className={styles.numberField}>
        <Text className={styles.numberFieldLabel}>{label}</Text>
        <InputNumber size="small" min={0} value={value} onChange={onChange} addonAfter="px" className={styles.numberInput} title={label} />
    </div>
);

// Color field with a visible label, paired with LabeledNumberField above so
// the two columns of the button style tab line up evenly.
const LabeledColorField = ({ label, value, defaultHex, onChange }) => (
    <div className={styles.numberField}>
        <Text className={styles.numberFieldLabel}>{label}</Text>
        <ColorPicker
            value={value || defaultHex}
            onChangeComplete={(c) => onChange(c.toHexString())}
            className={styles.colorPickerTrigger}
        />
    </div>
);

const LinkField = ({ component, imageComponent, iconComponent, allPageOptions, pagesLoading }) => {
    const translate = useTranslate();
    const style = component.getStyle();
    const el = component.getEl();

    const [imageSrc, setImageSrc] = useState(imageComponent?.getAttributes().src || '');
    const [imagePickerOpen, setImagePickerOpen] = useState(false);

    const applyImageSrc = (value) => {
        setImageSrc(value);
        imageComponent?.addAttributes({ src: value });
    };
    // `hasElementChild` alone isn't the right test here: a button very
    // commonly wraps its label in a decorative <span> (eg. `<a><span>Mua
    // ngay</span></a>`), which has an element child but real text to edit -
    // using that check hid the text tab for exactly that common case. What
    // actually matters is whether the link has any text anywhere in its
    // subtree at all: an <a> wrapping only media (eg. a linked <img>/<svg>)
    // has none - textContent is always empty for it - and `component.components(...)`
    // on blur *replaces* the anchor's children outright, so blurring that
    // always-empty field would silently wipe out the image. Text nested one
    // (or more) levels deep is safe to surface and edit; only true media-only
    // links need the text tab hidden.
    const linkText = el?.textContent?.trim() || '';
    const isMediaLink = !linkText;

    const [href, setHref] = useState(component.getAttributes().href || '');
    const [searchText, setSearchText] = useState(href);

    const [width, setWidth] = useState(() => parsePx(style.width || (el && getComputedStyleFor(el).width)));
    const [height, setHeight] = useState(() => parsePx(style.height || (el && getComputedStyleFor(el).height)));
    const [bgColor, setBgColor] = useState(() => readComputedColor(component, 'background-color'));
    const [borderRadius, setBorderRadius] = useState(
        () => parsePx(style['border-radius'] || (el && getComputedStyleFor(el).borderRadius)),
    );
    const [borderWidth, setBorderWidth] = useState(
        () => parsePx(style['border-width'] || (el && getComputedStyleFor(el).borderWidth)),
    );
    const [borderColor, setBorderColor] = useState(() => readComputedColor(component, 'border-color'));

    // Inner-text styling (the button's label), same fields/logic TextField
    // uses for headings/paragraphs.
    const [align, setAlign] = useState(() => {
        const own = style['text-align'];
        if (own) {
            return own;
        }
        return el ? getComputedStyleFor(el).textAlign : 'left';
    });
    const [textColor, setTextColor] = useState(() => readComputedColor(component, 'color'));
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

    // The full page list (size=1000) is fetched once by SectionEditPanel when
    // the editor first opens and handed down here as `allPageOptions`, so
    // this field just searches it in the frontend (via Select's own
    // `filterOption`) instead of round-tripping to the API on each keystroke.
    // Free-text values (external URLs, #anchors, mailto:...) still need to
    // work - Select only lets you pick from `options`, so whatever doesn't
    // match an existing page is injected as a one-off "create" option ahead
    // of the real list, letting the typed text itself be selected/committed.
    const selectOptions = useMemo(() => {
        const trimmed = searchText.trim();
        if (trimmed && !allPageOptions.some((opt) => opt.value === trimmed)) {
            return [{ value: trimmed, label: trimmed }, ...allPageOptions];
        }
        return allPageOptions;
    }, [searchText, allPageOptions]);

    const commitHref = (value) => {
        setHref(value);
        setSearchText(value);
        component.addAttributes({ href: value });
    };

    const applyPx = (setter, prop) => (value) => {
        setter(value);
        ensureStyleTarget(component);
        component.addStyle({ [prop]: value || value === 0 ? `${value}px` : '' });
    };

    const applyWidth = applyPx(setWidth, 'width');
    const applyHeight = applyPx(setHeight, 'height');
    const applyBorderRadius = applyPx(setBorderRadius, 'border-radius');

    const applyBgColor = (hex) => {
        setBgColor(hex);
        ensureStyleTarget(component);
        component.addStyle({ background: '', 'background-color': hex });
    };

    // Border width/color only render once `border-style` is set - defaulting
    // it to 'solid' the first time either is touched keeps a single click
    // from silently doing nothing.
    const applyBorderWidth = (value) => {
        setBorderWidth(value);
        ensureStyleTarget(component);
        component.addStyle({
            'border-width': value || value === 0 ? `${value}px` : '',
            'border-style': value || value === 0 ? 'solid' : '',
        });
    };

    const applyBorderColor = (hex) => {
        setBorderColor(hex);
        ensureStyleTarget(component);
        component.addStyle({ 'border-color': hex, 'border-style': 'solid' });
    };

    const applyAlign = (value) => {
        setAlign(value);
        ensureStyleTarget(component);
        component.addStyle({ 'text-align': value });
    };

    const applyTextColor = (hex) => {
        setTextColor(hex);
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

    return (
        <div className={styles.field}>
            <Text strong className={styles.fieldLabel}>
                {translate.formatMessage(commonMessage.buttonOrLink)}
            </Text>
            {imageComponent && (
                <>
                    {imageSrc && <img src={imageSrc} alt="" className={styles.imagePreview} />}
                    <Button
                        size="small"
                        icon={<PictureOutlined />}
                        onClick={() => setImagePickerOpen(true)}
                        className={imageSrc ? styles.rowGapTop : undefined}
                    >
                        {translate.formatMessage(commonMessage.changeImage)}
                    </Button>
                    <MediaPickerModal
                        open={imagePickerOpen}
                        kind={MEDIA_KIND_IMAGE}
                        onCancel={() => setImagePickerOpen(false)}
                        onSelect={(url) => {
                            applyImageSrc(url);
                            setImagePickerOpen(false);
                        }}
                    />
                </>
            )}
            {/* Always visible regardless of active tab - href is the one
                thing every link needs, and burying it inside a tab (as it
                used to be) made it too easy to miss. */}
            <div className={`${styles.numberField} ${styles.rowGapTop}`}>
                <Text className={styles.numberFieldLabel}>{translate.formatMessage(commonMessage.linkUrl)}</Text>
                <Select
                    showSearch
                    allowClear
                    value={href || undefined}
                    searchValue={searchText}
                    options={selectOptions}
                    filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.trim().toLowerCase())}
                    onSearch={setSearchText}
                    onChange={(value) => commitHref(value || '')}
                    onBlur={() => commitHref(searchText.trim())}
                    notFoundContent={pagesLoading ? <Spin size="small" /> : undefined}
                    placeholder="https://... hoặc chọn 1 trang"
                    style={{ width: '100%' }}
                />
            </div>
            <Tabs
                size="small"
                className={styles.rowGapTop}
                items={[
                    {
                        key: 'button',
                        label: translate.formatMessage(commonMessage.buttonTab),
                        children: (
                            <>
                                <div className={styles.row}>
                                    <LabeledNumberField
                                        label={translate.formatMessage(commonMessage.width)}
                                        value={width}
                                        onChange={applyWidth}
                                    />
                                    <LabeledNumberField
                                        label={translate.formatMessage(commonMessage.height)}
                                        value={height}
                                        onChange={applyHeight}
                                    />
                                </div>
                                <div className={`${styles.row} ${styles.rowGapTop}`}>
                                    <LabeledNumberField
                                        label={translate.formatMessage(commonMessage.borderRadius)}
                                        value={borderRadius}
                                        onChange={applyBorderRadius}
                                    />
                                    <LabeledNumberField
                                        label={translate.formatMessage(commonMessage.borderWidth)}
                                        value={borderWidth}
                                        onChange={applyBorderWidth}
                                    />
                                </div>
                                <div className={`${styles.row} ${styles.rowGapTop}`}>
                                    <LabeledColorField
                                        label={translate.formatMessage(commonMessage.backgroundColor)}
                                        value={bgColor}
                                        defaultHex="#ffffff"
                                        onChange={applyBgColor}
                                    />
                                    <LabeledColorField
                                        label={translate.formatMessage(commonMessage.borderColor)}
                                        value={borderColor}
                                        defaultHex="#000000"
                                        onChange={applyBorderColor}
                                    />
                                </div>
                            </>
                        ),
                    },
                    !isMediaLink && {
                        key: 'text',
                        label: translate.formatMessage(commonMessage.text),
                        children: (
                            <div className={styles.tabStack}>
                                <Input
                                    defaultValue={linkText}
                                    onBlur={(e) => component.components(escapeHtml(e.target.value))}
                                    placeholder={translate.formatMessage(commonMessage.text)}
                                />
                                <div className={`${styles.row} ${styles.rowGapTop}`}>
                                    <ColorPicker
                                        value={textColor || '#000000'}
                                        onChangeComplete={(c) => applyTextColor(c.toHexString())}
                                    />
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
                                <div className={`${styles.row} ${styles.rowGapTop}`}>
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
                        ),
                    },
                    !!iconComponent && {
                        key: 'icon',
                        label: translate.formatMessage(commonMessage.icon),
                        children: <SyncedIconControls component={iconComponent} />,
                    },
                ].filter(Boolean)}
            />
        </div>
    );
};

// Only the numeric px magnitude is editable here (not unit/percent), so a
// plain int parse is enough - anything non-numeric (eg. 'auto' or '') reads
// back as an empty field rather than 0, so the input doesn't lie about a size
// that was never actually set.
// Reading from the *computed* style (an element with no explicit width/border
// set yet) returns sub-pixel floats like "173.333px" or "1.48148px" - noisy
// and meaningless to show as an editable value. Rounding to a whole pixel
// keeps the field readable; it only affects the initial display, not what a
// user later types in.
const parsePx = (value) => {
    const match = /^([\d.]+)px$/.exec(String(value || '').trim());
    return match ? Math.round(parseFloat(match[1])) : undefined;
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
                kind={MEDIA_KIND_IMAGE}
                onCancel={() => setPickerOpen(false)}
                onSelect={(url) => {
                    applySrc(url);
                    setPickerOpen(false);
                }}
            />
        </div>
    );
};

// GrapesJS has no built-in trait/style UI for <iframe> (it's listed in
// MEDIA_TAGS so `collectFields` never descends into it as text), which is why
// selecting one previously showed no edit controls at all. Width/height/
// border-radius mirror ImageField; `title` is the HTML title attribute -
// besides being the standard accessibility label for an iframe, it's also
// the only way to tell two embedded iframes in the same section apart here,
// since otherwise every iframe field in the panel looks identical.
const IframeField = ({ component }) => {
    const translate = useTranslate();
    const style = component.getStyle();
    const el = component.getEl();
    const [title, setTitle] = useState(component.getAttributes().title || '');
    const [width, setWidth] = useState(() => parsePx(style.width || (el && getComputedStyleFor(el).width)));
    const [height, setHeight] = useState(() => parsePx(style.height || (el && getComputedStyleFor(el).height)));
    const [borderRadius, setBorderRadius] = useState(
        () => parsePx(style['border-radius'] || (el && getComputedStyleFor(el).borderRadius)),
    );

    const applyTitle = (value) => {
        setTitle(value);
        component.addAttributes({ title: value });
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
                {translate.formatMessage(commonMessage.iframe)}
            </Text>
            <Input
                defaultValue={title}
                onBlur={(e) => applyTitle(e.target.value)}
                placeholder={translate.formatMessage(commonMessage.iframeTitle)}
            />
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
        </div>
    );
};

// Holds the actual icon controls (color/size/library-picker) with no outer
// field label or wrapper, so the exact same UI can be dropped either
// straight into a standalone IconField (own label) or into LinkField's "Icon"
// tab (the tab's own title already says "Icon", a second label would be
// redundant).
const IconControls = ({ component }) => {
    const translate = useTranslate();
    const style = component.getStyle();
    const el = component.getEl();
    const [color, setColor] = useState(() => readComputedColor(component, 'color'));
    const [width, setWidth] = useState(() => parsePx(style.width || (el && getComputedStyleFor(el).width)));
    const [height, setHeight] = useState(() => parsePx(style.height || (el && getComputedStyleFor(el).height)));
    const [pickerOpen, setPickerOpen] = useState(false);
    const [svgError, setSvgError] = useState(false);

    const applyColor = (hex) => {
        setColor(hex);
        ensureStyleTarget(component);
        component.addStyle({ color: hex });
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

    const applySvgUrl = async (url) => {
        try {
            const res = await fetch(url);
            const svgText = await res.text();
            applyCustomSvg(component, svgText);
            setSvgError(false);
        } catch {
            setSvgError(true);
        }
    };

    return (
        <div className={styles.tabStack}>
            <div className={styles.row}>
                <ColorPicker value={color || '#1677ff'} onChangeComplete={(c) => applyColor(c.toHexString())} />
                <Button size="small" icon={<PictureOutlined />} onClick={() => setPickerOpen(true)}>
                    {translate.formatMessage(commonMessage.changeIcon)}
                </Button>
            </div>
            <div className={`${styles.row} ${styles.rowGapTop}`}>
                <LabeledNumberField
                    label={translate.formatMessage(commonMessage.width)}
                    value={width}
                    onChange={applyWidth}
                />
                <LabeledNumberField
                    label={translate.formatMessage(commonMessage.height)}
                    value={height}
                    onChange={applyHeight}
                />
            </div>
            {svgError && (
                <Text type="danger" className={styles.rowGapTop}>
                    {translate.formatMessage(commonMessage.invalidSvg)}
                </Text>
            )}
            <MediaPickerModal
                open={pickerOpen}
                kind={MEDIA_KIND_ICON}
                accept=".svg,image/svg+xml"
                title={translate.formatMessage(commonMessage.icon)}
                onCancel={() => setPickerOpen(false)}
                onSelect={(url) => {
                    applySvgUrl(url);
                    setPickerOpen(false);
                }}
            />
        </div>
    );
};

const IconField = ({ component }) => {
    const translate = useTranslate();
    return (
        <div className={styles.field}>
            <Text strong className={styles.fieldLabel}>
                {translate.formatMessage(commonMessage.icon)}
            </Text>
            <IconControls component={component} />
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

const SyncedBlockField = ({ component }) => {
    const version = useComponentVersion(component);
    return <BlockField key={version} component={component} />;
};

const SyncedTextField = ({ component, tagName }) => {
    const version = useComponentVersion(component);
    return <TextField key={version} component={component} tagName={tagName} />;
};

const SyncedLinkField = ({ component, imageComponent, iconComponent, allPageOptions, pagesLoading }) => {
    const version = useComponentVersion(component);
    return (
        <LinkField
            key={version}
            component={component}
            imageComponent={imageComponent}
            iconComponent={iconComponent}
            allPageOptions={allPageOptions}
            pagesLoading={pagesLoading}
        />
    );
};

const SyncedImageField = ({ component }) => {
    const version = useComponentVersion(component);
    return <ImageField key={version} component={component} />;
};

const SyncedIframeField = ({ component }) => {
    const version = useComponentVersion(component);
    return <IframeField key={version} component={component} />;
};

const SyncedIconField = ({ component }) => {
    const version = useComponentVersion(component);
    return <IconField key={version} component={component} />;
};

// Same remount-on-external-change wrapper as SyncedIconField, but for
// IconControls (used inside LinkField's "Icon" tab, which supplies its own
// label so it doesn't need IconField's wrapping header).
const SyncedIconControls = ({ component }) => {
    const version = useComponentVersion(component);
    return <IconControls key={version} component={component} />;
};

const SectionEditPanel = ({ editor, section }) => {
    const translate = useTranslate();
    const fields = useMemo(() => collectFields(section, editor), [section, editor]);

    // Fetched once when the panel first mounts (it stays mounted for the
    // whole editor session - see the stable `key="edit-panel"` in
    // PageBuilderEditor) and handed down to every link field below, instead
    // of each one re-fetching the full page list on its own.
    const [allPageOptions, setAllPageOptions] = useState([]);
    const [pagesLoading, setPagesLoading] = useState(true);
    const { execute: executeSearchPages } = useFetch(apiConfig.page.autoComplete, { immediate: false });

    useEffect(() => {
        executeSearchPages({
            params: { size: 1000, page: 0 },
            onCompleted: (response) => {
                setAllPageOptions(mapPageOptions(response?.data?.content));
                setPagesLoading(false);
            },
            onError: () => setPagesLoading(false),
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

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
                        return (
                            <SyncedLinkField
                                key={field.key}
                                component={field.component}
                                imageComponent={field.imageComponent}
                                iconComponent={field.iconComponent}
                                allPageOptions={allPageOptions}
                                pagesLoading={pagesLoading}
                            />
                        );
                    }
                    if (field.type === 'image') {
                        return <SyncedImageField key={field.key} component={field.component} />;
                    }
                    if (field.type === 'iframe') {
                        return <SyncedIframeField key={field.key} component={field.component} />;
                    }
                    if (field.type === 'icon') {
                        return <SyncedIconField key={field.key} component={field.component} />;
                    }
                    if (field.type === 'block') {
                        return <SyncedBlockField key={field.key} component={field.component} />;
                    }
                    return null;
                })}
            </div>
        </div>
    );
};

export default SectionEditPanel;