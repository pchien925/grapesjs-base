import { AppConstants, UploadFileTypes } from '@constants';
import apiConfig from '@constants/apiConfig';
import useFetch from '@hooks/useFetch';
import { showErrorMessage } from '@services/notifyService';

const buildFileUrl = (filePath) => {
    if (!filePath) return '';
    return `${AppConstants.contentRootUrl}${filePath}`;
};

// Wires GrapesJS's AssetManager `uploadFile` hook to the app's upload API, so a
// dropped/selected file lands in the AssetManager as soon as the upload finishes.
// Shared by every GrapesJS instance in this module (GrapesEditor, PageCanvasEditor)
// so there's one place that knows how the upload API and AssetManager talk to each other.
const useAssetUpload = (editorRef) => {
    const { execute: executeUpload } = useFetch(apiConfig.file.upload, { immediate: false });

    return (ev) => {
        const files = Array.from(ev.dataTransfer ? ev.dataTransfer.files : ev.target.files || []);

        files.forEach((file) => {
            executeUpload({
                data: {
                    type: UploadFileTypes.LOGO,
                    file,
                },
                onCompleted: (response) => {
                    if (response.result === true && editorRef.current) {
                        editorRef.current.AssetManager.add({
                            src: buildFileUrl(response.data.filePath),
                            name: file.name,
                        });
                    }
                },
                onError: () => {
                    showErrorMessage('Upload file thất bại');
                },
            });
        });
    };
};

export default useAssetUpload;
