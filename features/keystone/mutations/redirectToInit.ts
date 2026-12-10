import type { Context } from '.keystone/types';
import { adminSetupOpen } from '../domain/freshAdmin';

async function redirectToInit(root: any, args: any, context: Context) {
  return adminSetupOpen(context.prisma)
}

export default redirectToInit;