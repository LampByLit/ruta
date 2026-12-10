/** Setup is open only while nobody has an account. An admin with a phone closes it for good.
 * Accounts are never deleted to open the create-admin page again. */
export async function adminSetupOpen(prisma: { user: { count: Function } }): Promise<boolean> {
  return (await prisma.user.count()) === 0
}
