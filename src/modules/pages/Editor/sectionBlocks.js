export const CUSTOM_SECTION_CATEGORY = 'Section tuỳ chỉnh';
export const SECTION_BLOCK_ID_PREFIX = 'custom-section-';

// A section's `projectData` (SectionDto) is a full GrapesJS project export — same shape
// SectionBuilderEditor loads back into its own canvas. To use it as block `content` here we only
// need the actual designed markup: the root frame's `components` (its canvas IS the section, no
// wrapper page around it — see SectionBuilderEditor) plus any class-based `styles` the user set
// via the Style Manager (most base blocks in blocks.js use inline style, so this is often empty).
const parseSectionProject = (raw) => {
    if (!raw) return null;
    let parsed;
    try {
        parsed = JSON.parse(raw);
    } catch {
        return null;
    }
    const components = parsed?.pages?.[0]?.frames?.[0]?.component?.components;
    if (!Array.isArray(components) || components.length === 0) return null;
    return { components, styles: Array.isArray(parsed.styles) ? parsed.styles : [] };
};

// Wrapping in one root `<div>` gives the dropped section a single, named, lockable unit in the
// Layer Manager (bare components dropped as siblings have no group identity).
export const registerSectionBlocks = (editor, sections = []) => {
    sections.forEach((section) => {
        const project = parseSectionProject(section.projectData);
        if (!project) return; // never designed yet (e.g. just created, editor never opened) — skip

        if (project.styles.length) {
            // addCollection (documented public API for bulk-loading CssRuleJSON[], same shape as
            // `projectData.styles`) properly wires into the canvas's live render — unlike
            // `editor.Css.getAll().add(...)`, which only touches the underlying rules collection
            // without refreshing the canvas stylesheet, so a freshly dropped section showed no
            // CSS until the page was saved and reloaded (loadProjectData renders correctly).
            editor.Css.addCollection(project.styles);
        }

        editor.BlockManager.add(`${SECTION_BLOCK_ID_PREFIX}${section.id}`, {
            label: section.name,
            category: CUSTOM_SECTION_CATEGORY,
            content: {
                tagName: 'div',
                name: section.name,
                locked: !!section.isLock,
                components: project.components,
            },
        });
    });
};
