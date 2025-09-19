import axiosJWT from '@/utils/axios-intercepter';

export interface PaymentResponse {
  paymentUrl: string;
}

export interface PaymentQueryResponse {
  success: boolean;
  message: string;
  data: {
    vnp_Amount?: string;
    vnp_BankCode?: string;
    vnp_OrderInfo?: string;
    vnp_ResponseCode?: string;
    vnp_TransactionNo?: string;
    vnp_TransactionStatus?: string;
    vnp_TxnRef?: string;
    vnp_PayDate?: string;
    [key: string]: string | undefined;
  };
}

export interface CreatePaymentParams {
  amount: number;
  orderId?: string;
  bankCode?: string;
  orderInfo?: string;
  returnUrl?: string;
}

// Service for payment operations
const paymentService = {
  // Create a payment link
  createPayment: async (params: CreatePaymentParams): Promise<PaymentResponse> => {
    try {
      const response = await axiosJWT.post('/payment/create', {
        amount: params.amount,
        bankCode: params.bankCode || '',
        orderInfo: params.orderInfo || 'Thanh toán đơn hàng truyện tranh',
        returnUrl: params.returnUrl || window.location.origin + '/payment-result',
      });
      return response.data;
    } catch (error) {
      console.error('Lỗi khi tạo đường dẫn thanh toán:', error);
      throw error;
    }
  },

  // Query payment status
  queryPayment: async (orderId: string, transDate: string): Promise<PaymentQueryResponse> => {
    try {
      const response = await axiosJWT.post('/payment/query', {
        orderId,
        transDate,
      });
      return response.data;
    } catch (error) {
      console.error('Lỗi khi truy vấn thông tin thanh toán:', error);
      throw error;
    }
  },
};

export default paymentService;
