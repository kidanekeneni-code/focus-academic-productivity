import React, { useState } from 'react';
import { Smartphone, CheckCircle2, Copy, Check } from 'lucide-react';

const CODE_SNIPPETS = {
  overview: `// Focus — Native Android Studio Project Structure (included in android/)
Package Architecture:
├── core
│   ├── designsystem    // Dark navy, electric blue, and warm amber Compose tokens
│   ├── database        // Room Database, Entities (Course, Session, Task, Note, Exam), DAOs
│   ├── model           // Kotlin data classes & domain state models
│   ├── navigation      // Jetpack Navigation Compose routes & bottom bar
│   └── notifications   // Android NotificationChannels & exact alarm manager
├── feature
│   ├── dashboard       // Today's Bento dashboard, progress rings, weekly chart
│   ├── schedule        // Day/Week timetable with overlap detection
│   ├── focus           // Timestamp-based timer & foreground service
│   ├── tasks           // Student task checklist with Pending / In Progress / Completed
│   ├── notes           // Study notes & review flashcards
│   ├── insights        // Study hours, streaks, and subject breakdown
│   └── exams           // Exam countdown & topic review checklist
└── FocusApplication.kt // Application entry point`,

  gradle: `// android/app/build.gradle.kts
plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.ksp)
}

android {
    namespace = "com.focus.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.focus.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    buildFeatures {
        compose = true
    }
}`,

  manifest: `<!-- android/app/src/main/AndroidManifest.xml -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />

    <application
        android:name=".FocusApplication"
        android:theme="@style/Theme.Focus">
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`,

  service: `// android/app/src/main/java/com/focus/app/feature/focus/FocusTimerForegroundService.kt
package com.focus.app.feature.focus

import android.app.Service
import android.content.Intent
import android.os.IBinder
import androidx.core.app.NotificationCompat

class FocusTimerForegroundService : Service() {
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val notification = NotificationCompat.Builder(this, "focus_timer_channel")
            .setContentTitle("Focus Session in Progress")
            .setContentText("Keep concentrating on your study goal")
            .setOngoing(true)
            .build()
        startForeground(1001, notification)
        return START_STICKY
    }
    override fun onBind(intent: Intent?): IBinder? = null
}`,
};

type SnippetKey = keyof typeof CODE_SNIPPETS;

export const AboutSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SnippetKey>('overview');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(CODE_SNIPPETS[activeTab]);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">About / App info</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Platform details, offline storage overview, and the included Android Studio source files.
        </p>
      </div>

      {/* Transparent Environment & Platform Info */}
      <section className="glass-card p-5 space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed">
        <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>How Focus runs on your devices</span>
        </div>
        <p>
          Focus runs right away as an installable Progressive Web App (PWA) with full offline
          device storage, so you can install it on Android, iOS, or desktop from your browser menu
          with its own home-screen icon.
        </p>
        <p>
          This workspace runs Node.js without the Android SDK/JDK needed to compile a binary{' '}
          <code className="font-mono-num text-[var(--text-primary)]">.apk</code> file directly here.
          Instead, a structured Kotlin + Jetpack Compose source project is included in the{' '}
          <code className="font-mono-num text-[var(--text-primary)]">android/</code> folder so you
          can open and build it in Android Studio anytime.
        </p>
      </section>

      {/* Native Android Source Reference */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-[#60A5FA]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Android Studio Source Blueprint
            </h3>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="btn-glass min-h-[38px] px-3 py-1.5 inline-flex items-center gap-1.5 text-xs cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'overview', label: 'Project Layout' },
              { id: 'gradle', label: 'build.gradle.kts' },
              { id: 'manifest', label: 'AndroidManifest.xml' },
              { id: 'service', label: 'TimerService.kt' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer border ${
                activeTab === tab.id
                  ? 'bg-[#3B82F6]/25 border-[#60A5FA] text-[var(--text-primary)]'
                  : 'glass-tile text-[var(--text-secondary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <pre className="p-4 rounded-2xl bg-[#050A14]/90 border border-[var(--border-card)] text-xs font-mono-num text-[#CFE1FF] overflow-x-auto leading-relaxed whitespace-pre">
          {CODE_SNIPPETS[activeTab]}
        </pre>
      </section>
    </div>
  );
};
