import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment, PaymentStatus, PaymentMethod } from '../database/entities/payment.entity';
import { Booking, BookingStatus } from '../database/entities/booking.entity';
import { User } from '../database/entities/user.entity';
import { Vendor } from '../database/entities/vendor.entity';
import { InitializePaymentDto, VerifyPaymentDto, CreateRefundDto } from './dtos/payment.dto';
import { PaystackService } from '../utils/paystack.service';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
  ) {}

  /**
   * Initialize a payment with Paystack
   */
  async initializePayment(userId: string, initializePaymentDto: InitializePaymentDto): Promise<any> {
    // Validate user exists
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Create payment record with PENDING status
    const payment = new Payment();
    payment.status = PaymentStatus.PENDING;
    payment.method = PaymentMethod.PAYSTACK;
    payment.amount = initializePaymentDto.amount;
    payment.userId = userId;
    payment.user = user;

    // Calculate fees (3% customer fee, 7% vendor commission)
    const customerFee = initializePaymentDto.amount * 0.03; // 3% customer fee
    const vendorCommission = initializePaymentDto.amount * 0.07; // 7% vendor commission
    const platformRevenue = customerFee + vendorCommission;

    payment.customerFee = customerFee;
    payment.vendorCommission = vendorCommission;
    payment.platformRevenue = platformRevenue;

    const savedPayment = await this.paymentRepository.save(payment);

    // Initialize payment with Paystack
    try {
      const paystackResponse = await PaystackService.initializePayment({
        email: initializePaymentDto.email,
        amount: PaystackService.toKobo(initializePaymentDto.amount),
        reference: initializePaymentDto.reference || PaystackService.generateReference('ARY_PAY'),
        currency: initializePaymentDto.currency || 'NGN',
        callback_url: initializePaymentDto.callback_url,
        metadata: {
          ...initializePaymentDto.metadata,
          paymentId: savedPayment.id,
          userId: userId
        }
      });

      // Update payment with transaction ID from Paystack
      await this.paymentRepository.update(savedPayment.id, {
        transactionId: paystackResponse.data.reference
      });

      return {
        paymentId: savedPayment.id,
        authorization_url: paystackResponse.data.authorization_url,
        access_code: paystackResponse.data.access_code,
        reference: paystackResponse.data.reference
      };
    } catch (error) {
      // If Paystack initialization fails, update payment status to FAILED
      await this.paymentRepository.update(savedPayment.id, {
        status: PaymentStatus.FAILED
      });
      throw new BadRequestException('Payment initialization failed: ' + error.message);
    }
  }

  /**
   * Verify a payment with Paystack
   */
  async verifyPayment(verifyPaymentDto: VerifyPaymentDto): Promise<Payment> {
    try {
      const paystackResponse = await PaystackService.verifyPayment(verifyPaymentDto.reference);
      
      if (paystackResponse.data.status === 'success') {
        // Find payment by transactionId (which is the Paystack reference)
        let payment = await this.paymentRepository.findOne({
          where: { transactionId: verifyPaymentDto.reference }
        });

        if (!payment) {
          throw new NotFoundException(`Payment with reference ${verifyPaymentDto.reference} not found`);
        }

        // Update payment status to COMPLETED
        payment.status = PaymentStatus.COMPLETED;
        payment.completedAt = new Date();
        
        // Update booking status if payment is for a booking
        if (payment.bookingId) {
          const booking = await this.bookingRepository.findOne({ where: { id: payment.bookingId } });
          if (booking) {
            // Assuming successful payment means booking is confirmed
            booking.status = BookingStatus.CONFIRMED;
            booking.confirmedAt = new Date();
            await this.bookingRepository.save(booking);
          }
        }

        payment = await this.paymentRepository.save(payment);
        return payment;
      } else {
        // Payment failed, update status
        const payment = await this.paymentRepository.findOne({
          where: { transactionId: verifyPaymentDto.reference }
        });

        if (payment) {
          payment.status = PaymentStatus.FAILED;
          payment.failedAt = new Date();
          return await this.paymentRepository.save(payment);
        }

        throw new NotFoundException(`Payment with reference ${verifyPaymentDto.reference} not found`);
      }
    } catch (error) {
      throw new BadRequestException('Payment verification failed: ' + error.message);
    }
  }

  /**
   * Process a refund for a payment
   */
  async createRefund(userId: string, createRefundDto: CreateRefundDto): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id: createRefundDto.paymentId }
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new ConflictException('Cannot refund a payment that is not completed');
    }

    if (payment.isRefunded) {
      throw new ConflictException('Payment has already been refunded');
    }

    // In a real implementation, you would call Paystack to process the refund
    // For now, we'll just update the payment record

    payment.isRefunded = true;
    payment.refundedAt = new Date();
    payment.status = PaymentStatus.REFUNDED;

    return await this.paymentRepository.save(payment);
  }

  /**
   * Get a payment by ID
   */
  async getPayment(paymentId: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id: paymentId },
      relations: ['user', 'booking', 'vendor']
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  /**
   * Get payments for a specific booking
   */
  async getPaymentsByBooking(bookingId: string): Promise<Payment[]> {
    return await this.paymentRepository.find({
      where: { bookingId },
      order: { createdAt: 'DESC' }
    });
  }

  /**
   * Handle Paystack webhook
   */
  async handleWebhook(payload: any): Promise<void> {
    const event = payload.event;
    const data = payload.data;

    switch (event) {
      case 'charge.success':
        // Handle successful charge
        console.log('Charge successful:', data);
        // Update payment status, send notifications, etc.
        break;
      
      case 'charge.failed':
        // Handle failed charge
        console.log('Charge failed:', data);
        break;
      
      case 'transfer.success':
        // Handle successful transfer
        console.log('Transfer successful:', data);
        break;
      
      case 'transfer.failed':
        // Handle failed transfer
        console.log('Transfer failed:', data);
        break;
        
      default:
        console.log('Unhandled event:', event);
        break;
    }
  }
}