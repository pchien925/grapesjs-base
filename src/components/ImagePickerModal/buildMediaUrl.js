import { AppConstants } from '@constants';

const buildMediaUrl = (url) => {
    if (!url) return '';
    if (/^https?:\/\//i.test(url)) return url;
    return `${AppConstants.contentRootUrl}${url}`;
};

export default buildMediaUrl;
