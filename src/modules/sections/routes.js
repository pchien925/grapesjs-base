import { commonMessage } from '@locales/intl';
import BlankLayout from '@modules/main/BlankLayout';
import SectionListPage from '.';
import SectionCreateSavePage from './SectionCreateSavePage';
import SectionBuilderEditor from './Editor/SectionBuilderEditor';

const paths = {
    sectionListPage: '/sections',
    sectionCreatePage: '/sections/:id',
    sectionEditorPage: '/sections/:id/editor',
};

export default {
    sectionListPage: {
        path: paths.sectionListPage,
        auth: true,
        component: SectionListPage,
        pageOptions: {
            objectName: commonMessage.section,
            renderBreadcrumbs: (messages, t) => [{ breadcrumbName: t.formatMessage(messages.sectionManagement) }],
        },
    },
    sectionCreatePage: {
        path: paths.sectionCreatePage,
        component: SectionCreateSavePage,
        auth: true,
        pageOptions: {
            objectName: commonMessage.section,
            listPageUrl: paths.sectionListPage,
            renderBreadcrumbs: (messages, t, title) => [
                { breadcrumbName: t.formatMessage(messages.sectionManagement), path: paths.sectionListPage },
                { breadcrumbName: title },
            ],
        },
    },
    sectionEditorPage: {
        path: paths.sectionEditorPage,
        component: SectionBuilderEditor,
        auth: true,
        layout: BlankLayout,
        pageOptions: {
            listPageUrl: paths.sectionListPage,
        },
    },
};

export { paths as sectionRoutePaths };
