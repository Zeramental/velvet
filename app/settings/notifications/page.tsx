"use client";

import React, { useState, useEffect } from "react";
import { Bell, Mail, Smartphone, Volume2 } from "lucide-react";
import { loadProfileFromDB, saveProfileToDB } from "@/app/lib/db-storage";

export default function NotificationsSettingsPage() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [newMessageAlerts, setNewMessageAlerts] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);

  useEffect(() => {
    // Load saved preferences from database
    const loadSettings = async () => {
      try {
        const profile = await loadProfileFromDB();
        if (profile?.notification_settings) {
          setEmailNotifications(profile.notification_settings.emailNotifications !== undefined ? profile.notification_settings.emailNotifications : true);
          setPushNotifications(profile.notification_settings.pushNotifications || false);
          setNewMessageAlerts(profile.notification_settings.newMessageAlerts !== undefined ? profile.notification_settings.newMessageAlerts : true);
          setMarketingEmails(profile.notification_settings.marketingEmails || false);
        } else {
          // Fallback to localStorage
          if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('notification-settings');
            if (saved) {
              const parsed = JSON.parse(saved);
              setEmailNotifications(parsed.emailNotifications !== undefined ? parsed.emailNotifications : true);
              setPushNotifications(parsed.pushNotifications || false);
              setNewMessageAlerts(parsed.newMessageAlerts !== undefined ? parsed.newMessageAlerts : true);
              setMarketingEmails(parsed.marketingEmails || false);
            }
          }
        }
      } catch (error) {
        console.error('Error loading notification settings:', error);
      }
    };
    loadSettings();
  }, []);

  const saveSettings = async () => {
    const settings = {
      emailNotifications,
      pushNotifications,
      newMessageAlerts,
      marketingEmails,
    };
    
    // Save to database
    try {
      await saveProfileToDB({
        notification_settings: settings,
      });
    } catch (error) {
      console.error('Error saving notification settings to DB:', error);
    }
    
    // Also save to localStorage as fallback
    if (typeof window !== 'undefined') {
      localStorage.setItem('notification-settings', JSON.stringify(settings));
    }
  };

  useEffect(() => {
    saveSettings();
  }, [emailNotifications, pushNotifications, newMessageAlerts, marketingEmails]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Notifications</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Control how and when you receive notifications
        </p>
      </div>

      {/* Email Notifications */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Mail className="h-5 w-5 text-zinc-400" />
            <div>
              <h2 className="text-lg font-semibold text-white">Email Notifications</h2>
              <p className="text-sm text-zinc-400 mt-1">
                Receive notifications via email
              </p>
            </div>
          </div>
          <button
            onClick={() => setEmailNotifications(!emailNotifications)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-zinc-950 ${
              emailNotifications ? "bg-purple-600" : "bg-zinc-700"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                emailNotifications ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Push Notifications */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Smartphone className="h-5 w-5 text-zinc-400" />
            <div>
              <h2 className="text-lg font-semibold text-white">Push Notifications</h2>
              <p className="text-sm text-zinc-400 mt-1">
                Receive push notifications on your device
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              if (!pushNotifications) {
                // Request notification permission
                if ('Notification' in window && Notification.permission === 'default') {
                  Notification.requestPermission().then(permission => {
                    if (permission === 'granted') {
                      setPushNotifications(true);
                    }
                  });
                } else if (Notification.permission === 'granted') {
                  setPushNotifications(true);
                } else {
                  alert('Please enable notifications in your browser settings');
                }
              } else {
                setPushNotifications(false);
              }
            }}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-zinc-950 ${
              pushNotifications ? "bg-purple-600" : "bg-zinc-700"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                pushNotifications ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Notification Preferences</h2>

        {/* New Message Alerts */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-zinc-400" />
              <div>
                <h3 className="text-base font-semibold text-white">New Message Alerts</h3>
                <p className="text-sm text-zinc-400 mt-1">
                  Get notified when you receive new messages
                </p>
              </div>
            </div>
            <button
              onClick={() => setNewMessageAlerts(!newMessageAlerts)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-zinc-950 ${
                newMessageAlerts ? "bg-purple-600" : "bg-zinc-700"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  newMessageAlerts ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Marketing Emails */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-zinc-400" />
              <div>
                <h3 className="text-base font-semibold text-white">Marketing Emails</h3>
                <p className="text-sm text-zinc-400 mt-1">
                  Receive updates about new features and characters
                </p>
              </div>
            </div>
            <button
              onClick={() => setMarketingEmails(!marketingEmails)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-zinc-950 ${
                marketingEmails ? "bg-purple-600" : "bg-zinc-700"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  marketingEmails ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
