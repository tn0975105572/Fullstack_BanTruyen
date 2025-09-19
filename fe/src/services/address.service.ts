import { AddressShipping } from '@/types';
import axiosJWT from '@/utils/axios-intercepter';

export const addressService = {
    async getAddresses(): Promise<AddressShipping[]> {
        const response = await axiosJWT.get('/dia-chi');
        return response.data.data;
    },

    async getAddressById(id: string): Promise<AddressShipping> {
        const response = await axiosJWT.get(`/dia-chi/${id}`);
        return response.data.data;
    },

    async addAddress(address: Omit<AddressShipping, 'id' | 'userId'>): Promise<AddressShipping> {
        const response = await axiosJWT.post('/dia-chi/create', address);
        return response.data.data;
    },

    async updateAddress(id: string, address: Partial<Omit<AddressShipping, 'id' | 'userId'>>): Promise<AddressShipping> {
        const response = await axiosJWT.put(`/dia-chi/update/${id}`, address);
        return response.data.data;
    },

    async deleteAddress(id: string): Promise<void> {
        await axiosJWT.delete(`/dia-chi/delete/${id}`);
    },
};
