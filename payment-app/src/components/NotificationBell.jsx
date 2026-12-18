import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../DataContext';
import axios from 'axios';

export default function NotificationBell() {
  const { user, api, socket } = useData();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const fetchNotifications = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const res = await api.get(`/notifications`);
      setNotifications(res.data);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  useEffect(() => {
    if (socket) {
      const handleNewNotification = (notification) => {
        setNotifications(prev => [notification, ...prev]);
      };

      socket.on('new_notification', handleNewNotification);

      return () => {
        socket.off('new_notification', handleNewNotification);
      };
    }
  }, [socket]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const handleMarkRead = async () => {
    if (unreadCount === 0) return;
    
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      await api.put(`/notifications/mark-read`, {});
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Failed to mark notifications read", err);
    }
  };

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button 
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen && unreadCount > 0) {
            handleMarkRead();
          }
        }}
        style={{ background: 'transparent', border: 'none', cursor: 'pointer', position: 'relative', padding: '0.5rem', color: 'var(--sz-navy)' }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
        
        {unreadCount > 0 && (
          <span style={{ position: 'absolute', top: '2px', right: '4px', backgroundColor: 'var(--sz-orange)', color: 'white', fontSize: '0.7rem', fontWeight: 'bold', padding: '2px 6px', borderRadius: '10px' }}>
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div style={{ position: 'absolute', right: 0, top: '100%', width: '320px', background: 'var(--white)', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', border: '1px solid var(--sz-border)', zIndex: 100, overflow: 'hidden' }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--sz-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--sz-navy)' }}>Notifications</h3>
          </div>
          
          <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--sz-text-light)', fontSize: '0.9rem' }}>
                No notifications yet.
              </div>
            ) : (
              notifications.map(n => (
                <div key={n._id} style={{ padding: '1rem', borderBottom: '1px solid rgba(0,0,0,0.03)', display: 'flex', alignItems: 'flex-start', backgroundColor: n.isRead ? 'transparent' : 'rgba(243, 156, 18, 0.05)' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: n.isRead ? 'transparent' : 'var(--sz-orange)', marginTop: '6px', marginRight: '12px', flexShrink: 0 }}></div>
                  <div>
                    <div style={{ color: 'var(--sz-navy)', fontSize: '0.9rem', lineHeight: 1.4 }}>{n.message}</div>
                    <div style={{ color: 'var(--sz-text-light)', fontSize: '0.75rem', marginTop: '0.4rem' }}>{new Date(n.date).toLocaleString()}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
