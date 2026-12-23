package in.harshpreet.wrap;

import android.app.*;
import android.content.*;
import java.time.*;

public class Reminder extends BroadcastReceiver {
    static boolean enabled(Context context) {
        return context.getSharedPreferences("wrap", Context.MODE_PRIVATE).getBoolean("monthly", false);
    }

    static void schedule(Context context) {
        AlarmManager alarms = context.getSystemService(AlarmManager.class);
        PendingIntent trigger = PendingIntent.getBroadcast(context, 0,
            new Intent(context, Reminder.class), PendingIntent.FLAG_IMMUTABLE);
        alarms.cancel(trigger);
        if (!enabled(context)) return;
        ZonedDateTime now = ZonedDateTime.now();
        ZonedDateTime next = now.withDayOfMonth(1).with(LocalTime.of(10, 0));
        if (!next.isAfter(now)) next = next.plusMonths(1);
        alarms.set(AlarmManager.RTC, next.toInstant().toEpochMilli(), trigger);
    }

    @Override public void onReceive(Context context, Intent intent) {
        if (!enabled(context)) return;
        schedule(context);
        if (intent.getAction() != null) return;
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (!manager.areNotificationsEnabled()) return;
        manager.createNotificationChannel(new NotificationChannel("edition", "Monthly editions",
            NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open = PendingIntent.getActivity(context, 0,
            new Intent(context, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        Notification note = new Notification.Builder(context, "edition")
            .setSmallIcon(R.drawable.mark)
            .setContentTitle("A new month, a new Wrap")
            .setContentText("Turn last month’s moments into your next edition.")
            .setContentIntent(open).setAutoCancel(true).build();
        try { manager.notify(1, note); } catch (SecurityException denied) { /* Permission changed. */ }
    }
}
