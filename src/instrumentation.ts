export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { startSportwatchCronScheduler } = await import('@/modules/sportwatch/scheduler');
    startSportwatchCronScheduler();
  }
}
