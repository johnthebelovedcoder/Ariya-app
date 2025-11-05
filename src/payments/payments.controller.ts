import { Controller, Post, Get, Patch, Body, Param, UseGuards, Req, HttpCode, HttpStatus, RawBody } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { 
  InitializePaymentDto, 
  VerifyPaymentDto, 
  CreateRefundDto, 
  GetPaymentDto, 
  GetPaymentByBookingDto 
} from './dtos/payment.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Request } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth, ApiParam } from '@nestjs/swagger';

@ApiTags('Payments')
@Controller('api/v1/payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('initialize')
  @ApiOperation({ summary: 'Initialize a payment with Paystack' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ type: InitializePaymentDto })
  @ApiResponse({ status: 201, description: 'Payment initialized successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async initializePayment(@Req() req: Request, @Body() initializePaymentDto: InitializePaymentDto) {
    const userId = req.user?.id;
    return await this.paymentsService.initializePayment(userId, initializePaymentDto);
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify a payment with Paystack' })
  @ApiBody({ type: VerifyPaymentDto })
  @ApiResponse({ status: 200, description: 'Payment verified successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  async verifyPayment(@Body() verifyPaymentDto: VerifyPaymentDto) {
    return await this.paymentsService.verifyPayment(verifyPaymentDto);
  }

  @Post(':paymentId/refund')
  @ApiOperation({ summary: 'Create a refund for a payment' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'paymentId', description: 'Payment ID' })
  @ApiBody({ type: CreateRefundDto })
  @ApiResponse({ status: 200, description: 'Refund processed successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @ApiResponse({ status: 409, description: 'Payment already refunded or cannot be refunded' })
  async createRefund(@Req() req: Request, @Param('paymentId') paymentId: string, @Body() createRefundDto: CreateRefundDto) {
    createRefundDto.paymentId = paymentId;
    const userId = req.user?.id;
    return await this.paymentsService.createRefund(userId, createRefundDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get payment details by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Payment ID' })
  @ApiResponse({ status: 200, description: 'Payment details retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  async getPayment(@Param('id') id: string) {
    return await this.paymentsService.getPayment(id);
  }

  @Get('booking/:bookingId')
  @ApiOperation({ summary: 'Get payments for a specific booking' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'bookingId', description: 'Booking ID' })
  @ApiResponse({ status: 200, description: 'Payments retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'No payments found for this booking' })
  async getPaymentsByBooking(@Param('bookingId') bookingId: string) {
    return await this.paymentsService.getPaymentsByBooking(bookingId);
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Handle Paystack webhook' })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Webhook processed successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async handleWebhook(@Body() payload: any) {
    await this.paymentsService.handleWebhook(payload);
    return { message: 'Webhook processed successfully' };
  }
}