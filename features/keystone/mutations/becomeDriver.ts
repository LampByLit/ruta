import { GraphQLError } from 'graphql'
import { canonicalPhone } from '../../phones/parse'
import { humanSessionId } from '../access'

const fail = (code: string): never => {
  throw new GraphQLError(code, { extensions: { code: 'KS_USER_INPUT_ERROR' } })
}

/** Phone and PIN signup for a driver. Never the Admin role, and never the first account. */
export async function becomeDriver(_root: unknown, args: { name?: string | null; phone?: string | null; pin?: string | null }, context: any) {
  if (humanSessionId(context.session)) fail('DRIVER_SIGNED_IN')
  if (await context.prisma.user.count() === 0) fail('DRIVER_NEED_ADMIN')
  const name = String(args.name || '').trim()
  const phone = canonicalPhone(String(args.phone || ''))
  const pin = String(args.pin || '')
  if (!name || name.length > 80) fail('DRIVER_NAME')
  if (!phone || !/^\d{6}$/.test(pin)) fail('DRIVER_BAD_INPUT')
  if (await context.prisma.user.findUnique({ where: { phone }, select: { id: true } })) fail('DRIVER_NUMBER_TAKEN')

  let userId = ''
  try {
    const created = await context.sudo().query.User.createOne({
      data: { name, phone, password: pin },
      query: 'id role { name }',
    })
    userId = String(created?.id || '')
    if (!userId) fail('DRIVER_BAD_INPUT')
    if (created?.role?.name === 'Admin') {
      await context.prisma.user.delete({ where: { id: userId } })
      fail('DRIVER_NEED_ADMIN')
    }
    const fleets = await context.prisma.fleet.findMany({ select: { id: true }, take: 2 })
    await context.prisma.driverProfile.create({
      data: {
        userId,
        publicName: name,
        status: 'pending_review',
        dispatchStatus: 'offline',
        acceptsScheduled: true,
        ...(fleets.length === 1 ? { fleetId: fleets[0].id } : {}),
      },
    })
  } catch (error) {
    if (userId) await context.prisma.user.delete({ where: { id: userId } }).catch(() => {})
    if (error instanceof GraphQLError) throw error
    const text = error instanceof Error ? error.message : ''
    if (/unique constraint/i.test(text)) fail('DRIVER_NUMBER_TAKEN')
    fail('DRIVER_BAD_INPUT')
  }
  return { id: userId }
}
