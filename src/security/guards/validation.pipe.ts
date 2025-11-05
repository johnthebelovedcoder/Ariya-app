import { PipeTransform, Injectable, ArgumentMetadata, BadRequestException } from '@nestjs/common';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

@Injectable()
export class ValidationPipe implements PipeTransform<any> {
  async transform(value: any, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }
    const object = plainToClass(metatype, value);
    const errors = await validate(object);
    if (errors.length > 0) {
      // Format error message for security
      const formattedErrors = errors.map(error => {
        // Remove detailed constraint information for security
        return {
          property: error.property,
          value: error.value,
          constraints: Object.keys(error.constraints || {}).map(key => error.constraints[key])
        };
      });
      
      throw new BadRequestException({
        message: 'Validation failed',
        errors: formattedErrors
      });
    }
    return object;
  }

  private toValidate(metatype: Function): boolean {
    const types: Function[] = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }
}