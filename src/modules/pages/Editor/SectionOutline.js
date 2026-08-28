import { DeleteOutlined, HolderOutlined, LockOutlined, PlusOutlined } from '@ant-design/icons';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { Button, Collapse, Dropdown, Empty, Popconfirm, Typography } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import PageSettingsPanel from './PageSettingsPanel';
import { buildSectionContent } from './sectionBlocks';
import styles from './SectionOutline.module.scss';

const { Text } = Typography;

const getSectionItems = (editor) => {
    const wrapper = editor?.getWrapper();

    if (!wrapper) {
        return [];
    }

    return wrapper.components().map((component) => ({
        id: component.getId(),
        component,
        name: component.getName(),
        locked: !!component.get('locked'),
    }));
};

// Numbers labels that repeat (eg. two "Hero" blocks dropped on the same page)
// so the list stays useful without needing unique names per instance.
const withDuplicateLabels = (items) => {
    const counts = {};

    return items.map((item) => {
        counts[item.name] = (counts[item.name] || 0) + 1;
        const label = counts[item.name] > 1 ? `${item.name} (${counts[item.name]})` : item.name;
        return { ...item, label };
    });
};

const SectionOutline = ({ editor, sections = [], selectedId }) => {
    const translate = useTranslate();
    const [items, setItems] = useState([]);
    const [draggingId, setDraggingId] = useState(null);
    const [dropIndicator, setDropIndicator] = useState(null);
    const draggedIdRef = useRef(null);

    useEffect(() => {
        if (!editor) {
            setItems([]);
            return undefined;
        }

        // `editor.loadProjectData` (used by "Làm mới canvas") replaces the wrapper's
        // component tree, so the components collection we listen on has to be
        // re-fetched on every `project:load`, not just once when `editor` is set.
        let collection = null;

        const sync = () => setItems(withDuplicateLabels(getSectionItems(editor)));

        const bindCollection = () => {
            collection?.off('add remove sort reset', sync);
            collection = editor.getWrapper()?.components();
            collection?.on('add remove sort reset', sync);
            sync();
        };

        bindCollection();
        editor.on('project:load', bindCollection);

        return () => {
            collection?.off('add remove sort reset', sync);
            editor.off('project:load', bindCollection);
        };
    }, [editor]);

    const handleSelect = (component) => {
        editor.select(component, { scroll: true });
    };

    const handleDelete = (component) => {
        component.remove();
    };

    // Custom drag image so the browser's native drag ghost shows the section's
    // name instead of a low-contrast snapshot of the row (which otherwise gets
    // clipped by the sidebar's overflow and is hard to read while dragging).
    const handleDragStart = (e, item) => {
        draggedIdRef.current = item.id;
        setDraggingId(item.id);

        const preview = document.createElement('div');
        preview.className = styles.dragPreview;
        preview.textContent = item.label;
        document.body.appendChild(preview);
        e.dataTransfer.setDragImage(preview, 12, 16);
        e.dataTransfer.effectAllowed = 'move';
        setTimeout(() => preview.remove(), 0);
    };

    // Splits each row in half: hovering the top half means "insert before this
    // row", the bottom half means "insert after" - this is what lets the
    // indicator line (and the rows below it) track the cursor precisely.
    const handleItemDragOver = (e, index) => {
        e.preventDefault();
        const rect = e.currentTarget.getBoundingClientRect();
        const position = e.clientY - rect.top < rect.height / 2 ? 'before' : 'after';
        setDropIndicator((prev) =>
            prev?.index === index && prev?.position === position ? prev : { index, position },
        );
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const draggedId = draggedIdRef.current;
        const indicator = dropIndicator;

        setDraggingId(null);
        setDropIndicator(null);
        draggedIdRef.current = null;

        if (!draggedId || !indicator) {
            return;
        }

        const draggedIndex = items.findIndex((item) => item.id === draggedId);
        const dragged = items[draggedIndex]?.component;
        if (!dragged) {
            return;
        }

        // Account for the dragged row disappearing from its old slot: once it's
        // removed, every index after it shifts back by one.
        const rawIndex = indicator.position === 'before' ? indicator.index : indicator.index + 1;
        const targetIndex = draggedIndex < rawIndex ? rawIndex - 1 : rawIndex;

        dragged.move(editor.getWrapper(), { at: targetIndex });
    };

    const handleDragEnd = () => {
        setDraggingId(null);
        setDropIndicator(null);
        draggedIdRef.current = null;
    };

    const insertionSlot = dropIndicator
        ? dropIndicator.position === 'before'
            ? dropIndicator.index
            : dropIndicator.index + 1
        : null;

    const handleAddSection = (section) => {
        const content = buildSectionContent(section);
        if (!content) {
            return;
        }
        editor.getWrapper().append(content);
    };

    const menuItems = sections.length
        ? sections.map((section) => ({
              key: String(section.id),
              label: section.name,
              onClick: () => handleAddSection(section),
          }))
        : [{ key: 'empty', label: translate.formatMessage(commonMessage.noCustomSections), disabled: true }];

    return (
        <div className={styles.outline}>
            {editor && (
                <Collapse
                    ghost
                    className={styles.pageSettingsCollapse}
                    items={[
                        {
                            key: 'page-settings',
                            label: translate.formatMessage(commonMessage.pageSettings),
                            children: <PageSettingsPanel editor={editor} />,
                        },
                    ]}
                />
            )}
            <div className={styles.header}>
                <Text strong>{translate.formatMessage(commonMessage.pageSections)}</Text>
            </div>
            <div
                className={styles.list}
                onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) {
                        setDropIndicator(null);
                    }
                }}
            >
                {items.length === 0 && (
                    <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={translate.formatMessage(commonMessage.noSections)}
                        className={styles.empty}
                    />
                )}
                {items.map((item, index) => (
                    <React.Fragment key={item.id}>
                        {insertionSlot === index && <div className={styles.dropIndicator} />}
                        <div
                            className={`${styles.item} ${draggingId === item.id ? styles.itemDragging : ''} ${
                                selectedId === item.id ? styles.itemActive : ''
                            }`}
                            draggable
                            onClick={() => handleSelect(item.component)}
                            onDragStart={(e) => handleDragStart(e, item)}
                            onDragOver={(e) => handleItemDragOver(e, index)}
                            onDrop={handleDrop}
                            onDragEnd={handleDragEnd}
                        >
                            <HolderOutlined className={styles.handle} />
                            <Text className={styles.label} ellipsis={{ tooltip: item.label }}>
                                {item.label}
                            </Text>
                            {item.locked && <LockOutlined className={styles.lockIcon} />}
                            <Popconfirm
                                title={translate.formatMessage(commonMessage.deleteSectionConfirmTitle)}
                                description={translate.formatMessage(commonMessage.deleteSectionConfirmContent)}
                                okText={translate.formatMessage(commonMessage.confirm)}
                                cancelText={translate.formatMessage(commonMessage.cancel)}
                                onConfirm={() => handleDelete(item.component)}
                                onCancel={(e) => e?.stopPropagation()}
                            >
                                <DeleteOutlined
                                    className={styles.deleteIcon}
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </Popconfirm>
                        </div>
                    </React.Fragment>
                ))}
                {insertionSlot === items.length && <div className={styles.dropIndicator} />}
            </div>
            <div className={styles.footer}>
                <Dropdown
                    menu={{ items: menuItems, className: styles.sectionMenu }}
                    trigger={['click']}
                    disabled={!editor}
                >
                    <Button block icon={<PlusOutlined />}>
                        {translate.formatMessage(commonMessage.addSection)}
                    </Button>
                </Dropdown>
            </div>
        </div>
    );
};

export default SectionOutline;
