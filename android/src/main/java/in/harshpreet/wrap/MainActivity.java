package in.harshpreet.wrap;

import android.app.*;
import android.app.usage.*;
import android.content.*;
import android.os.Bundle;
import android.provider.Settings;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.Toast;
import java.io.OutputStream;
import java.time.*;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private WebView view;
    private byte[] pending;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        view = new WebView(this);
        view.setBackgroundColor(0xff111111);
        android.widget.FrameLayout frame = new android.widget.FrameLayout(this);
        frame.setBackgroundColor(0xff111111);
        frame.addView(view);
        frame.setOnApplyWindowInsetsListener((v, w) -> {
            v.setPadding(w.getSystemWindowInsetLeft(), w.getSystemWindowInsetTop(),
                         w.getSystemWindowInsetRight(), w.getSystemWindowInsetBottom());
            return w;
        });
        setContentView(frame);
        WebSettings settings = view.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        view.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return true;
            }
        });
        view.setWebChromeClient(new WebChromeClient());
        view.addJavascriptInterface(new LocalTools(), "WrapAndroid");
        if (Reminder.enabled(this)) Reminder.schedule(this);
        view.loadUrl("file:///android_asset/index.html");
    }

    private void message(String text) {
        runOnUiThread(() -> Toast.makeText(this, text, Toast.LENGTH_LONG).show());
    }

    @Override protected void onResume() {
        super.onResume();
        if (Reminder.enabled(this) && !getSystemService(NotificationManager.class).areNotificationsEnabled()) setReminders(false);
    }

    @Override public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        super.onRequestPermissionsResult(code, names, results);
        if (code == 12 && results.length > 0) {
            setReminders(results[0] == android.content.pm.PackageManager.PERMISSION_GRANTED);
        }
    }

    private void setReminders(boolean enabled) {
        getSharedPreferences("wrap", MODE_PRIVATE).edit().putBoolean("monthly", enabled).apply();
        Reminder.schedule(this);
        view.evaluateJavascript("refreshReminder()", null);
    }

    public final class LocalTools {
        @JavascriptInterface public boolean monthly() { return Reminder.enabled(MainActivity.this); }
        @JavascriptInterface public void toggleMonthly() {
            runOnUiThread(() -> {
                if (monthly()) { setReminders(false); return; }
                if (android.os.Build.VERSION.SDK_INT >= 33 &&
                        checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) !=
                        android.content.pm.PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, 12);
                } else if (!getSystemService(NotificationManager.class).areNotificationsEnabled()) {
                    message("Enable notifications in Android settings.");
                } else setReminders(true);
            });
        }

        @JavascriptInterface public void usage(String period) {
            try {
                AppOpsManager ops = getSystemService(AppOpsManager.class);
                if (ops.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,
                    android.os.Process.myUid(), getPackageName()) != AppOpsManager.MODE_ALLOWED) {
                    runOnUiThread(() -> new AlertDialog.Builder(MainActivity.this)
                        .setTitle("Use Android app activity?")
                        .setMessage("Wrap can suggest an app and estimated minutes for this edition. Data stays on this phone. Grant usage access in Settings, then tap again.")
                        .setNegativeButton("Skip", null)
                        .setPositiveButton("Settings", (d, i) -> startActivity(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)))
                        .show());
                    return;
                }
                boolean yearly = period.length() == 4;
                LocalDate from = yearly ? Year.parse(period).atDay(1) : YearMonth.parse(period).atDay(1);
                LocalDate to = yearly ? from.plusYears(1) : from.plusMonths(1);
                ZoneId zone = ZoneId.systemDefault();
                long start = from.atStartOfDay(zone).toInstant().toEpochMilli();
                long end = Math.min(System.currentTimeMillis(), to.atStartOfDay(zone).toInstant().toEpochMilli());
                if (end <= start || from.getYear() < 2000) return;
                java.util.List<UsageStats> usage = new java.util.ArrayList<>(
                    getSystemService(UsageStatsManager.class).queryAndAggregateUsageStats(start, end).values());
                usage.sort((a,b) -> Long.compare(b.getTotalTimeInForeground(), a.getTotalTimeInForeground()));
                org.json.JSONArray choices = new org.json.JSONArray();
                for (UsageStats item : usage) {
                    if (choices.length() == 10 || item.getTotalTimeInForeground() < 60000) break;
                    String name = item.getPackageName();
                    try { name = getPackageManager().getApplicationLabel(
                          getPackageManager().getApplicationInfo(name, 0)).toString(); }
                    catch (android.content.pm.PackageManager.NameNotFoundException ignored) {}
                    choices.put(new org.json.JSONArray().put(name).put(item.getTotalTimeInForeground()/60000));
                }
                if (choices.length() == 0) { message("No retained activity over one minute."); return; }
                String call = "chooseUsage(" + JSONObject.quote(period) + "," + choices + ")";
                runOnUiThread(() -> view.evaluateJavascript(call, null));
            } catch (RuntimeException ex) { message("Activity unavailable. Enter totals manually."); }
        }

        @JavascriptInterface public void save(String png) {
            if (png.length() > 12000000 || !png.startsWith("iVBORw0KGgo")) return;
            byte[] bytes = android.util.Base64.decode(png, android.util.Base64.DEFAULT);
            runOnUiThread(() -> {
                pending = bytes;
                startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("image/png")
                    .putExtra(Intent.EXTRA_TITLE, "Wrap.png"), 8);
            });
        }
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != 8) return;
        byte[] bytes = pending;
        pending = null;
        if (result != RESULT_OK || data == null) return;
        if (bytes == null) { message("Tap Save card again."); return; }
        new Thread(() -> {
            try (OutputStream out = getContentResolver().openOutputStream(data.getData(), "wt")) {
                out.write(bytes);
                message("Card saved");
            } catch (Exception e) { message("Could not save card."); }
        }).start();
    }
}
