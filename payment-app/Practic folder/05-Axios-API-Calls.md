# Axios API Calls & Interceptors

**File:** `src/DataContext.jsx`

We use Axios for all our HTTP requests instead of the built-in `fetch` API because it provides powerful features like interceptors that simplify our code.

## Key Interview Questions & Answers

### 1. "How do you handle authenticating requests so the user doesn't have to send their token every time?"
Show the `api` Axios instance creation in `DataContext.jsx`.

```javascript
// 1. Create a custom Axios instance
const api = axios.create({
  baseURL: API_URL,
});

// 2. Set up a Request Interceptor
api.interceptors.request.use((config) => {
  // Before EVERY request is sent, check if we have a token
  if (token) {
    // If we do, attach it to the headers automatically
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));
```

**Explanation:**
Instead of manually typing `headers: { Authorization: 'Bearer ...' }` on every single GET and POST request across our entire application, we created an Axios *interceptor*. 
Think of it like a checkpoint. Before any request leaves the browser, Axios runs it through this function. If the user is logged in (has a `token`), it automatically attaches that token to the `Authorization` header. This keeps our code incredibly DRY (Don't Repeat Yourself).

### 2. "What happens if the user's session expires while they are using the app?"
Show the Response Interceptor right below the Request Interceptor.

```javascript
// Set up a Response Interceptor
api.interceptors.response.use(
  (response) => response, // If the response is successful, just pass it through
  (error) => {
    // If the server returns an error...
    if (error.response && error.response.status === 401) {
      // 401 Unauthorized means the token expired or is invalid
      logout(); // Automatically log the user out!
    }
    return Promise.reject(error);
  }
);
```

**Explanation:**
Just like we intercept outgoing requests, we intercept incoming responses. If the backend ever responds with a `401 Unauthorized` status code (which happens if a JWT token expires), this interceptor catches it *before* the individual component that made the request even sees the error. It immediately calls the `logout()` function, which clears the token and kicks the user back to the login screen, ensuring a secure application state.
