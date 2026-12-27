export async function activatePendingSeller(user, shouldAutoActivate) {
  if (
    shouldAutoActivate &&
    user?.role === 'seller' &&
    user.status === 'pending'
  ) {
    user.status = 'active'
    await user.save()
  }
  return user
}
