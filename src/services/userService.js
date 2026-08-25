import { storageKeys } from "@constants";
import { getData, removeItem, setData } from '@itz/react-utils';

const { USER_ACCESS_TOKEN, USER_REFRESH_TOKEN, USER_KIND, IS_MFA_ENABLE } = storageKeys;

export const getCacheAccessToken = () => getData(USER_ACCESS_TOKEN);

export const getCacheRefreshToken = () => getData(USER_REFRESH_TOKEN);

export const setCacheAccessToken = (accessToken) => setData(USER_ACCESS_TOKEN, accessToken);

export const setCacheRefreshToken = (refreshToken) => setData(USER_REFRESH_TOKEN, refreshToken);

export const setCacheToken = (accessToken, refreshToken) => {
    setCacheAccessToken(accessToken);
    setCacheRefreshToken(refreshToken);
};

export const removeCacheAccessToken = () => removeItem(USER_ACCESS_TOKEN);

export const removeCacheRefreshToken = () => removeItem(USER_REFRESH_TOKEN);

export const removeUserKind = () => removeItem(USER_KIND);

export const getIsMfaEnable = () => getData(IS_MFA_ENABLE);

export const setIsMfaEnable = (isMfaEnable) => setData(IS_MFA_ENABLE, !!isMfaEnable);

export const removeIsMfaEnable = () => removeItem(IS_MFA_ENABLE);

export const removeCacheToken = () => {
    removeCacheAccessToken();
    removeCacheRefreshToken();
    removeUserKind();
    removeIsMfaEnable();
};
