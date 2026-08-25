import { useSelector } from 'react-redux';

import { UserTypes } from '@constants';
import accountSelectors from '@selectors/account';
import { getCacheAccessToken, removeCacheToken } from '@services/userService';
import { accountActions } from '@store/actions';
import { jwtDecode } from 'jwt-decode';
import { useCallback, useMemo } from 'react';
import useActionLoading from './useActionLoading';
import useFetchAction from './useFetchAction';

const useAuth = () => {
    const profile = useSelector(accountSelectors.selectProfile);
    const token = getCacheAccessToken();
    const immediate = !!token && !profile;

    useFetchAction(
        accountActions.getProfile,
        { immediate },
        {
            onError: (err) => {
                if (err?.response?.data?.result === false) {
                    const errCode = err?.response?.data?.code;
                    if (errCode === 'ERROR') {
                        removeCacheToken();
                    }
                }
            },
        },
    );

    const { loading } = useActionLoading(accountActions.getProfile.type);

    const permissions = profile?.group?.permissions?.map((permission) => permission.action);
    // console.log('permission',permissions);

    const permissionCodes = useMemo(() => {
        if (!token) return [];
        try {
            const { authorities } = jwtDecode(token);
            return authorities?.length > 0 ? authorities.map((role) => role.replace(/^ROLE_/, '')) : [];
        } catch (e) {
            return [];
        }
    }, [token]);

    const kind = profile?.kind;
    const isSuperAdmin = profile?.isSuperAdmin;
    const isAdmin = useCallback(() => {
        if (kind === UserTypes.ADMIN) return true;
        return false;
    }, [kind]);

    return {
        isAdmin,
        isAuthenticated: !!profile,
        profile,
        kind,
        permissions,
        permissionCodes,
        token,
        loading: immediate || loading,
        isSuperAdmin,
    };
};

export default useAuth;
