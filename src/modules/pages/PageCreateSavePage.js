import { PageWrapper } from '@itz/react-cms-element';
import apiConfig from '@constants/apiConfig';
import useSaveBase from '@hooks/useSaveBase';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import { showSuccessMessage } from '@services/notifyService';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import PageCreateForm from './PageCreateForm';

const PageCreateSavePage = ({ pageOptions }) => {
    const translate = useTranslate();
    const navigate = useNavigate();

    const { mixinFuncs, loading, onSave, setIsChangedFormValues, title } = useSaveBase({
        apiConfig: {
            create: apiConfig.page.create,
        },
        options: {
            getListUrl: pageOptions.listPageUrl,
            objectName: translate.formatMessage(pageOptions.objectName),
        },
        override: (funcs) => {
            // funcs.onInsertCompleted = (responseData) => {
            //     if (responseData.result === true) {
            //         showSuccessMessage(translate.formatMessage(commonMessage.createPageSuccess));
            //         navigate(`/pages/${responseData.data.id}/editor`, { replace: true });
            //     }
            // };
        },
    });

    return (
        <PageWrapper loading={loading} routes={pageOptions.renderBreadcrumbs(commonMessage, translate, title)}>
            <PageCreateForm
                setIsChangedFormValues={setIsChangedFormValues}
                formId={mixinFuncs.getFormId()}
                actions={mixinFuncs.renderActions()}
                onSubmit={onSave}
            />
        </PageWrapper>
    );
};

export default PageCreateSavePage;
