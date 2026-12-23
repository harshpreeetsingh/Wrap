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
        view.setOnApplyWindowInsetsListener((v, w) -> {
            v.setPadding(w.getSystemWindowInsetLeft(), w.getSystemWindowInsetTop(),
                         w.getSystemWindowInsetRight(), w.getSystemWindowInsetBottom());
            return w;
        });
        setContentView(view);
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
        view.loadUrl("file:///android_asset/index.html");
    }

    private void message(String text) {
        runOnUiThread(() -> Toast.makeText(this, text, Toast.LENGTH_LONG).show());
    }

    public final class LocalTools {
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
                UsageStats best = null;
                for (UsageStats item : getSystemService(UsageStatsManager.class)
                        .queryAndAggregateUsageStats(start, end).values()) {
                    if (item.getTotalTimeInForeground() > 0 && (best == null ||
                        item.getTotalTimeInForeground() > best.getTotalTimeInForeground())) best = item;
                }
                if (best == null) { message("No retained activity for this period."); return; }
                String name = best.getPackageName();
                try { name = getPackageManager().getApplicationLabel(
                        getPackageManager().getApplicationInfo(name, 0)).toString(); }
                catch (android.content.pm.PackageManager.NameNotFoundException ignored) {}
                String call = "suggestUsage(" + JSONObject.quote(period) + "," + JSONObject.quote(name)
                        + "," + best.getTotalTimeInForeground()/60000 + ")";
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
