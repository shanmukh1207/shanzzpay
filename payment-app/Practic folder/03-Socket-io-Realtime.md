# Socket.io Real-time Communication

**File:** `src/DataContext.jsx`

Socket.io is used to provide instant updates to the user without them having to refresh the page.

## Key Interview Questions & Answers

### 1. "How do we handle real-time balance updates when someone sends us money?"
Show the `useEffect` block inside `DataContext.jsx` where the socket is initialized.

```javascript
// Inside DataContext.jsx useEffect
const newSocket = io(SOCKET_URL);

newSocket.on('connect', () => {
  // 1. Join a specific room based on our user ID
  newSocket.emit('join', userRes.data._id); 
});

// 2. Listen for 'balance_update' events from the server
newSocket.on('balance_update', (data) => {
  // 3. Update the React state immediately
  setUser(prev => prev ? { ...prev, balance: prev.balance + data.amount } : prev);
});

setSocket(newSocket);
```

**Explanation of the flow:**
1. **Connection**: When the user logs in and the `DataContext` mounts, we establish a persistent connection to the backend using `io(SOCKET_URL)`.
2. **Joining a Room**: Once connected, we immediately emit a `join` event, sending our `_id`. The backend uses this to put our specific connection into a "room" just for us. This ensures we only get our notifications, not everyone else's.
3. **Listening**: We set up a listener using `newSocket.on('balance_update')`. If another user sends us money, the backend processes it and emits a `balance_update` event specifically to our "room".
4. **Instant UI Update**: The moment our browser receives that event, the callback function runs. It takes the `amount` sent from the server and updates our local React state `user.balance`. Because it's React state, the dashboard instantly re-renders showing the new higher balance, without any page refresh!
5. **Cleanup**: It's important to mention that in the `useEffect` cleanup function (`return () => { if (socket) socket.disconnect(); }`), we close the connection when the component unmounts or the user logs out to save memory.
