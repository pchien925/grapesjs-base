import { PageWrapper } from '@itz/react-cms-element';
import apiConfig from '@constants/apiConfig';
import useSaveBase from '@hooks/useSaveBase';
import useTranslate from '@hooks/useTranslate';
import { commonMessage } from '@locales/intl';
import React from 'react';
import SectionCreateForm from './SectionCreateForm';

const SectionCreateSavePage = ({ pageOptions }) => {
    const translate = useTranslate();

    const { detail, mixinFuncs, loading, onSave, setIsChangedFormValues, isEditing, title } = useSaveBase({
        apiConfig: {
            getById: apiConfig.section.getById,
            create: apiConfig.section.create,
            update: apiConfig.section.update,
        },
        options: {
            getListUrl: pageOptions.listPageUrl,
            objectName: translate.formatMessage(pageOptions.objectName),
        },
        override: (funcs) => {
            // CreateSectionForm/UpdateSectionForm both require projectData (non-null), but this
            // form only edits name/isLock — never content (that's SectionBuilderEditor). On create,
            // send an empty placeholder (SectionBuilderEditor's parse guard treats it as a blank
            // canvas); on update, forward the section's existing content untouched.
            funcs.prepareCreateData = (data) => ({
                ...data,
                projectData: '{}',
            });
            funcs.prepareUpdateData = (data) => ({
                ...data,
                id: detail.id,
                projectData: detail.projectData,
            });
        },
    });

    return (
        <PageWrapper loading={loading} routes={pageOptions.renderBreadcrumbs(commonMessage, translate, title)}>
            <SectionCreateForm
                setIsChangedFormValues={setIsChangedFormValues}
                dataDetail={detail || {}}
                isEditing={isEditing}
                formId={mixinFuncs.getFormId()}
                actions={mixinFuncs.renderActions()}
                onSubmit={onSave}
            />
        </PageWrapper>
    );
};

export default SectionCreateSavePage;
