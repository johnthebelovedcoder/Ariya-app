import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class PaystackService {
  private readonly baseUrl = 'https://api.paystack.co';
  private readonly apiKey = process.env.PAYSTACK_SECRET_KEY;

  /**
   * Initialize a payment transaction
   */
  static async initializePayment(data: {
    email: string;
    amount: number; // Amount in kobo
    reference?: string;
    currency?: string;
    callback_url?: string;
    metadata?: any;
  }): Promise<any> {
    const config = {
      method: 'post',
      url: `${process.env.PAYSTACK_BASE_URL || 'https://api.paystack.co'}/transaction/initialize`,
      headers: {
        'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      data: {
        email: data.email,
        amount: data.amount,
        reference: data.reference || PaystackService.generateReference('ARY'),
        currency: data.currency || 'NGN',
        callback_url: data.callback_url,
        metadata: data.metadata || {},
      },
    };

    try {
      const response = await axios(config);
      return response.data;
    } catch (error) {
      console.error('Paystack initialize payment error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Verify a payment transaction
   */
  static async verifyPayment(reference: string): Promise<any> {
    const config = {
      method: 'get',
      url: `${process.env.PAYSTACK_BASE_URL || 'https://api.paystack.co'}/transaction/verify/${reference}`,
      headers: {
        'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      },
    };

    try {
      const response = await axios(config);
      return response.data;
    } catch (error) {
      console.error('Paystack verify payment error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Create a customer on Paystack
   */
  static async createCustomer(data: {
    email: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    metadata?: any;
  }): Promise<any> {
    const config = {
      method: 'post',
      url: `${process.env.PAYSTACK_BASE_URL || 'https://api.paystack.co'}/customer`,
      headers: {
        'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      data: {
        email: data.email,
        first_name: data.first_name,
        last_name: data.last_name,
        phone: data.phone,
        metadata: data.metadata || {},
      },
    };

    try {
      const response = await axios(config);
      return response.data;
    } catch (error) {
      console.error('Paystack create customer error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Charge an authorization
   */
  static async chargeAuthorization(data: {
    email: string;
    amount: number; // Amount in kobo
    authorization_code: string;
    reference?: string;
  }): Promise<any> {
    const config = {
      method: 'post',
      url: `${process.env.PAYSTACK_BASE_URL || 'https://api.paystack.co'}/transaction/charge_authorization`,
      headers: {
        'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      data: {
        email: data.email,
        amount: data.amount,
        authorization_code: data.authorization_code,
        reference: data.reference || PaystackService.generateReference('ARY_CHARGE'),
      },
    };

    try {
      const response = await axios(config);
      return response.data;
    } catch (error) {
      console.error('Paystack charge authorization error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Resolve a bank account
   */
  static async resolveAccount(data: {
    account_number: string;
    bank_code: string;
  }): Promise<any> {
    const config = {
      method: 'post',
      url: `${process.env.PAYSTACK_BASE_URL || 'https://api.paystack.co'}/bank/resolve`,
      headers: {
        'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      data: {
        account_number: data.account_number,
        bank_code: data.bank_code,
      },
    };

    try {
      const response = await axios(config);
      return response.data;
    } catch (error) {
      console.error('Paystack resolve account error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Create a transfer recipient
   */
  static async createTransferRecipient(data: {
    type: string;
    name: string;
    account_number: string;
    bank_code: string;
    currency?: string;
    metadata?: any;
  }): Promise<any> {
    const config = {
      method: 'post',
      url: `${process.env.PAYSTACK_BASE_URL || 'https://api.paystack.co'}/transferrecipient`,
      headers: {
        'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      data: {
        type: data.type,
        name: data.name,
        account_number: data.account_number,
        bank_code: data.bank_code,
        currency: data.currency || 'NGN',
        metadata: data.metadata || {},
      },
    };

    try {
      const response = await axios(config);
      return response.data;
    } catch (error) {
      console.error('Paystack create transfer recipient error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Initiate a transfer
   */
  static async initiateTransfer(data: {
    source: string;
    amount: number; // Amount in kobo
    recipient: string;
    reference?: string;
    reason?: string;
  }): Promise<any> {
    const config = {
      method: 'post',
      url: `${process.env.PAYSTACK_BASE_URL || 'https://api.paystack.co'}/transfer`,
      headers: {
        'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      data: {
        source: data.source || 'balance',
        amount: data.amount,
        recipient: data.recipient,
        reference: data.reference || PaystackService.generateReference('ARY_TRANSFER'),
        reason: data.reason,
      },
    };

    try {
      const response = await axios(config);
      return response.data;
    } catch (error) {
      console.error('Paystack initiate transfer error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Static method to convert naira to kobo
   */
  static toKobo(amount: number): number {
    return Math.round(amount * 100);
  }

  /**
   * Static method to convert kobo to naira
   */
  static fromKobo(amount: number): number {
    return amount / 100;
  }

  /**
   * Static method to generate a reference
   */
  static generateReference(prefix: string = 'ARY'): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Verify webhook signature
   */
  static verifyWebhookSignature(payload: string, signature: string): boolean {
    const crypto = require('crypto');
    const hash = crypto
      .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
      .update(payload)
      .digest('hex');

    return hash === signature;
  }
}