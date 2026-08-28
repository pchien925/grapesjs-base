import { commonMessage } from '@locales/intl';
import MediaListPage from '.';

const paths = {
    mediaListPage: '/media',
};

export default {
    mediaListPage: {
        path: paths.mediaListPage,
        auth: true,
        component: MediaListPage,
        pageOptions: {
            objectName: commonMessage.media,
            renderBreadcrumbs: (messages, t) => [{ breadcrumbName: t.formatMessage(messages.mediaManagement) }],
        },
    },
};

export { paths as mediaRoutePaths };
