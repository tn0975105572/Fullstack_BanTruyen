import axiosJWT from '@/utils/axios-intercepter';

const UPLOAD_API_URL = '/upload';

const uploadService = {
    uploadImage: async (file: File): Promise<string> => {
        try {
            const formData = new FormData();
            formData.append('image', file);

            const response = await axiosJWT.post(`${UPLOAD_API_URL}/image`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            return response.data?.file.url;
        } catch (error) {
            console.error('Lỗi khi upload ảnh:', error);
            throw error;
        }
    },

    uploadFile: async (file: File): Promise<string> => {
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await axiosJWT.post(UPLOAD_API_URL, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            return response.data.url;
        } catch (error) {
            console.error('Lỗi khi upload file:', error);
            throw error;
        }
    },
};

export default uploadService;
