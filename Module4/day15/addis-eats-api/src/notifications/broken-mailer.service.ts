import { Injectable } from '@nestjs/common';
import type { MailerService, SendMailInput } from './mail.types';

@Injectable()
export class BrokenMailerService implements MailerService {
  async send(_input: SendMailInput): Promise<void> {
    throw new Error('Deliberately broken mail provider');
  }
}
