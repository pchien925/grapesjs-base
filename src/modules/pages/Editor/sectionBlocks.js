export const CUSTOM_SECTION_CATEGORY = 'Section tuỳ chỉnh';

export const SECTION_BLOCK_ID_PREFIX = 'custom-section-';

const parseSectionProject = (raw) => {
    if (!raw) {
        return null;
    }

    let parsed;

    try {
        parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch (error) {
        console.error('Invalid section projectData', error);
        return null;
    }

    const frame = parsed?.pages?.[0]?.frames?.[0];
    const components = frame?.component?.components;

    if (!Array.isArray(components) || components.length === 0) {
        return null;
    }

    const styles = Array.isArray(parsed?.styles) ? parsed.styles : [];

    return {
        components,
        styles,
    };
};

// Shared between the Block Manager entry (drag from the "Section tuỳ chỉnh"
// category) and the section outline's "add" button, so both paths always
// produce the same component shape from a section record.
export const buildSectionContent = (section) => {
    const project = parseSectionProject(section.projectData);

    if (!project) {
        return null;
    }

    return {
        type: 'default',
        tagName: 'div',
        name: section.name,
        locked: !!section.isLock,
        components: project.components,
        styles: project.styles,
    };
};

export const registerSectionBlocks = (editor, sections = []) => {
    if (!editor) {
        return;
    }

    const blockManager = editor.BlockManager;

    sections.forEach((section) => {
        const content = buildSectionContent(section);

        if (!content) {
            return;
        }

        const blockId = `${SECTION_BLOCK_ID_PREFIX}${section.id}`;

        if (blockManager.get(blockId)) {
            blockManager.remove(blockId);
        }

        blockManager.add(blockId, {
            label: section.name,
            category: CUSTOM_SECTION_CATEGORY,
            attributes: {
                class: 'fa fa-columns',
            },
            content,
        });
    });
};
