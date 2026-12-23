# Wrap

Turn a month or year of phone activity into an animated, downloadable edition.

![Desktop preview](preview.png)

Run python3 -m http.server 8080 --bind 127.0.0.1 and open http://127.0.0.1:8080. Run node test.cjs for story checks.

Use Make yours to enter an app and its minutes. Skip any other fields you cannot measure. A blank value hides a metric, while a zero is part of the story. Each period has one local edition. The sample is marked on every card. Duo accepts a friend's two shared totals in memory. Export the visible card as a PNG and review it before sharing. Titles are playful rules based on counts.

Browser edition has no tracking SDK, phone permissions, accounts, push service or invented rankings. The archive is local browser storage and can be cleared. Full native activity tracking and real opt-in cohorts are future work.

## Android preview

Build with JDK 17, Android SDK 35 and Gradle 8.11.1 from android/ using ./gradlew assembleDebug. The APK bundles the same interface without internet permission. On Android 10+ an optional Usage Access prompt can suggest up to ten apps and approximate foreground minutes. System buckets may overlap period boundaries. Review the suggestion and enter remaining fields manually. Revoke access in system settings at any time. Card export opens the system file picker.

Monthly reminders are opt-in. Android schedules a local, inexact alarm for the first of each month at 10 AM local time. This invites you to create a story. It does not automatically collect data. The toggle cancels the pending reminder. Android may delay reminders or block them when the app is force-stopped.

Tested on an Android 15 emulator with local storage, restart, document export and reminder scheduling. Real device validation and release signing are outstanding. The debug APK is for testing only.

## Browser checks

With Node 24, Chrome and Playwright available, run node browser.cjs. Requires Python 3 for a temporary loopback web server.
