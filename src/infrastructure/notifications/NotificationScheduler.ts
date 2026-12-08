import cron, { ScheduledTask } from "node-cron";
import { ProcessScheduledNotificationsUseCase } from "../../application/use-cases/notification/ProcessScheduledNotificationsUseCase";

export class NotificationScheduler {
  private task: ScheduledTask | null = null;
  private isRunning = false;

  constructor(
    private readonly processScheduledNotificationsUseCase: ProcessScheduledNotificationsUseCase
  ) {}

  start(): void {
    if (this.task) {
      return;
    }

    this.task = cron.schedule("* * * * *", async () => {
      if (this.isRunning) {
        return;
      }

      this.isRunning = true;
      try {
        const result = await this.processScheduledNotificationsUseCase.execute(new Date());
        if (result.notificationsSent > 0 || result.invalidTokensRemoved > 0) {
          console.log(
            `[NotificationScheduler] Checked ${result.checkedUsers} users: sent ${result.notificationsSent} notification(s), pruned ${result.invalidTokensRemoved} invalid token(s).`
          );
        }
      } catch (error) {
        console.error("[NotificationScheduler] Error processing scheduled notifications:", error);
      } finally {
        this.isRunning = false;
      }
    });

    console.log("[NotificationScheduler] Push notification scheduler started (runs every minute).");
  }

  stop(): void {
    if (this.task) {
      this.task.stop();
      this.task = null;
    }
  }
}
