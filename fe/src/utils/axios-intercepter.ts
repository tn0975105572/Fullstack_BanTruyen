import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import Cookies from 'js-cookie';
import { redirect } from 'next/navigation';
import config from '@/configs/config';


interface RefreshTokenResponse {
    accessToken: string;
    refreshToken: string;
}


function fetchRefreshToken(token: string): Promise<RefreshTokenResponse> {
    return new Promise(async (resolve, reject) => {
        try {
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/auth/refresh-token`, {
                headers: {
                    refreshToken: token,
                },
            });
            resolve(res.data);
        } catch (error) {
            reject(error);
        }
    });
}

function createAxiosJwtInstance() {

    const axiosJWT = axios.create({
        baseURL: config.NODE_ENV === 'development' ? config.API_URL_DEV : config.API_URL_PROD,
        withCredentials: true,
    });

    console.log(`Axios JWT instance created with base URL: ${axiosJWT.defaults.baseURL}`);
    
    axiosJWT.interceptors.request.use(
        async (config) => {
            const accessToken = Cookies.get('accessToken');
            const refreshToken = Cookies.get('refreshToken');
            if (!accessToken) {
                if (refreshToken) {
                    const res = await fetchRefreshToken(refreshToken);
                    if (res) {
                        Cookies.set('accessToken', res.accessToken);
                        Cookies.set('refreshToken', res.refreshToken);
                        config.headers.Authorization = `Bearer ${res.accessToken}`;
                    }

                    return config;
                }

                redirect("/sign-in");

            }
            const decodedToken = jwtDecode(accessToken as string);

            if (decodedToken.exp && decodedToken.exp < new Date().getTime() / 1000) {
                console.log('refresh');
                if (!refreshToken) {
                    throw new Error('Refresh token is missing');
                }
                const res = await fetchRefreshToken(refreshToken);
                if (res) {
                    Cookies.set('accessToken', res.accessToken);
                    Cookies.set('refreshToken', res.refreshToken);
                    config.headers.Authorization = `Bearer ${res.accessToken}`;
                }
            } else {
                config.headers.Authorization = `Bearer ${accessToken}`;
            }
            return config;
        },
        (err) => {
            return Promise.reject(err);
        },
    );

    return axiosJWT;
}

const axiosJWT = createAxiosJwtInstance();

export default axiosJWT;
