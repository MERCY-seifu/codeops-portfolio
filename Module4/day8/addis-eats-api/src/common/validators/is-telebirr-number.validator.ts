import { registerDecorator, ValidationOptions } from 'class-validator';

export const TELEBIRR = /^(?:\+251|0)9\d{8}$/;

export function IsTeleBirrNumber(options?: ValidationOptions) {
  return (object: object, propertyName: string): void => {
    registerDecorator({
      name: 'isTeleBirrNumber',
      target: object.constructor,
      propertyName,
      options,
      validator: {
        validate: (value: unknown): boolean =>
          typeof value === 'string' && TELEBIRR.test(value),
        defaultMessage: (): string =>
          'phone must be a TeleBirr number: 09xxxxxxxx or +2519xxxxxxxx',
      },
    });
  };
}
