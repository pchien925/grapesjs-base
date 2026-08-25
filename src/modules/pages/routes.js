import { commonMessage } from '@locales/intl';
import BlankLayout from '@modules/main/BlankLayout';
import PageListPage from '.';
import PageCreateSavePage from './PageCreateSavePage';
import PageBuilderEditor from './Editor/PageBuilderEditor';

const paths = {
    pageListPage: '/pages',
    pageCreatePage: '/pages/:id',
    pageEditorPage: '/pages/:id/editor',
};

export default {
    pageListPage: {
        path: paths.pageListPage,
        auth: true,
        component: PageListPage,
        pageOptions: {
            objectName: commonMessage.page,
            renderBreadcrumbs: (messages, t) => [{ breadcrumbName: t.formatMessage(messages.pageManagement) }],
        },
    },
    pageCreatePage: {
        path: paths.pageCreatePage,
        component: PageCreateSavePage,
        auth: true,
        pageOptions: {
            objectName: commonMessage.page,
            listPageUrl: paths.pageListPage,
            renderBreadcrumbs: (messages, t, title) => [
                { breadcrumbName: t.formatMessage(messages.pageManagement), path: paths.pageListPage },
                { breadcrumbName: title },
            ],
        },
    },
    pageEditorPage: {
        path: paths.pageEditorPage,
        component: PageBuilderEditor,
        auth: true,
        layout: BlankLayout,
        pageOptions: {
            listPageUrl: paths.pageListPage,
        },
    },
};

export { paths as pageRoutePaths };
