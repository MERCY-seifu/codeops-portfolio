import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'scheduledNeedsTime', async: false })
export class ScheduledNeedsTime implements ValidatorConstraintInterface {
  validate(scheduledFor: unknown, args: ValidationArguments): boolean {
    const dto = args.object as {
      isScheduled?: boolean;
      scheduledFor?: unknown;
    };
    if (!dto.isScheduled) {
      return true;
    }
    return (
      scheduledFor instanceof Date &&
      !Number.isNaN(scheduledFor.getTime()) &&
      scheduledFor.getTime() > Date.now()
    );
  }

  defaultMessage(): string {
    return 'scheduledFor must be a future time when isScheduled is true';
  }
}
